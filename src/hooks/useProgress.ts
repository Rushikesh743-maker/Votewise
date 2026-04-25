// Central progress + gamification system. Persists to localStorage immediately
// and to Firestore (when the user is signed in) so progress follows the user
// across devices. Used by Election Flow quizzes, Eligibility, Simulator, and
// the personalized Dashboard.

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

export const FLOW_STEP_IDS = [
  "registration",
  "verification",
  "campaign",
  "voting",
  "counting",
  "results",
] as const;
export type FlowStepId = (typeof FLOW_STEP_IDS)[number];

export interface ProgressState {
  /** Step IDs the user has finished (read intro + answered the quiz). */
  completedSteps: FlowStepId[];
  /** Quiz answers keyed by step id: true = correct, false = incorrect. */
  quizResults: Partial<Record<FlowStepId, boolean>>;
  /** Last eligibility check outcome (null = never run). */
  eligibility: { eligible: boolean; at: number } | null;
  /** Whether the user has cast a simulated vote. */
  hasVoted: boolean;
  /** Last update timestamp (ms). */
  updatedAt: number;
}

const EMPTY: ProgressState = {
  completedSteps: [],
  quizResults: {},
  eligibility: null,
  hasVoted: false,
  updatedAt: 0,
};

const LS_KEY = "votewise-progress";

function loadLocal(): ProgressState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      ...EMPTY,
      ...parsed,
      completedSteps: (parsed.completedSteps ?? []).filter((s): s is FlowStepId =>
        (FLOW_STEP_IDS as readonly string[]).includes(s)
      ),
      quizResults: parsed.quizResults ?? {},
    };
  } catch {
    return EMPTY;
  }
}

function saveLocal(state: ProgressState) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch { /* ignore */ }
}

/** Levels — based on completed steps + quiz score + eligibility check + vote. */
export type Level = "Beginner" | "Aware" | "Expert";

export interface LevelInfo {
  level: Level;
  /** 0-100 progress percentage toward Expert. */
  percent: number;
  /** Human-readable next milestone. */
  nextMilestone: string;
  /** First incomplete flow step id, or null when all done. */
  nextStep: FlowStepId | null;
  /** Number of correct quiz answers. */
  correctQuizzes: number;
}

export function computeLevel(p: ProgressState): LevelInfo {
  const correct = Object.values(p.quizResults).filter(Boolean).length;
  const totalSignals = FLOW_STEP_IDS.length + 2; // 6 steps + eligibility + vote
  const earnedSignals = p.completedSteps.length + (p.eligibility ? 1 : 0) + (p.hasVoted ? 1 : 0);
  const percent = Math.min(100, Math.round((earnedSignals / totalSignals) * 100));

  let level: Level = "Beginner";
  if (percent >= 75 && correct >= 4) level = "Expert";
  else if (percent >= 35 || correct >= 2) level = "Aware";

  const nextStep = FLOW_STEP_IDS.find((s) => !p.completedSteps.includes(s)) ?? null;

  let nextMilestone = "Complete the Election Journey to level up.";
  if (level === "Beginner") nextMilestone = "Finish 3 journey steps and answer 2 quizzes correctly to reach Aware.";
  else if (level === "Aware") nextMilestone = "Complete all journey steps, run an eligibility check, and cast a simulated vote to reach Expert.";
  else nextMilestone = "You're an Expert! Share VoteWise with a friend.";

  return { level, percent, nextMilestone, nextStep, correctQuizzes: correct };
}

/**
 * Hook: read & mutate the user's progress. Mirrors local state to Firestore
 * when signed in. Optimistic-local writes — Firestore failures are silent.
 */
export function useProgress() {
  const { user } = useAuth();
  const [state, setState] = useState<ProgressState>(() => loadLocal());
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from Firestore once (and merge with local — keep the newer one).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user || !db) { setHydrated(true); return; }
      try {
        const snap = await getDoc(doc(db, "progress", user.uid));
        if (cancelled) return;
        if (snap.exists()) {
          const remote = snap.data() as ProgressState;
          const local = loadLocal();
          const winner = (remote.updatedAt ?? 0) > (local.updatedAt ?? 0) ? remote : local;
          setState(winner);
          saveLocal(winner);
        } else {
          // Push current local state up so it follows the user on first sign-in
          const local = loadLocal();
          if (local.updatedAt > 0) {
            setDoc(doc(db, "progress", user.uid), { ...local, syncedAt: serverTimestamp() }).catch(() => {});
          }
        }
      } catch { /* ignore */ }
      if (!cancelled) setHydrated(true);
    })();
    return () => { cancelled = true; };
  }, [user]);

  const persist = useCallback(
    (next: ProgressState) => {
      saveLocal(next);
      setState(next);
      if (user && db) {
        setDoc(doc(db, "progress", user.uid), { ...next, syncedAt: serverTimestamp() }).catch(() => {});
      }
    },
    [user]
  );

  const completeStep = useCallback(
    (id: FlowStepId, quizCorrect?: boolean) => {
      setState((prev) => {
        const completedSteps = prev.completedSteps.includes(id) ? prev.completedSteps : [...prev.completedSteps, id];
        const quizResults = quizCorrect === undefined
          ? prev.quizResults
          : { ...prev.quizResults, [id]: quizCorrect };
        const next = { ...prev, completedSteps, quizResults, updatedAt: Date.now() };
        saveLocal(next);
        if (user && db) {
          setDoc(doc(db, "progress", user.uid), { ...next, syncedAt: serverTimestamp() }).catch(() => {});
        }
        return next;
      });
    },
    [user]
  );

  const setEligibility = useCallback(
    (eligible: boolean) => {
      setState((prev) => {
        const next = { ...prev, eligibility: { eligible, at: Date.now() }, updatedAt: Date.now() };
        saveLocal(next);
        if (user && db) {
          setDoc(doc(db, "progress", user.uid), { ...next, syncedAt: serverTimestamp() }).catch(() => {});
        }
        return next;
      });
    },
    [user]
  );

  const setHasVoted = useCallback(
    (voted: boolean) => {
      setState((prev) => {
        if (prev.hasVoted === voted) return prev;
        const next = { ...prev, hasVoted: voted, updatedAt: Date.now() };
        saveLocal(next);
        if (user && db) {
          setDoc(doc(db, "progress", user.uid), { ...next, syncedAt: serverTimestamp() }).catch(() => {});
        }
        return next;
      });
    },
    [user]
  );

  const reset = useCallback(() => persist({ ...EMPTY, updatedAt: Date.now() }), [persist]);

  return {
    state,
    hydrated,
    level: computeLevel(state),
    completeStep,
    setEligibility,
    setHasVoted,
    reset,
  };
}
