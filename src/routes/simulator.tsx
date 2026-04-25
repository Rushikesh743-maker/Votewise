import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell, Legend, LabelList } from "recharts";
import { CheckCircle2, RotateCcw, Vote as VoteIcon, Cpu, Info, ShieldAlert, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  CANDIDATES, castVote, emptyTally, leader, percentage, totalVotes, winnerMargin, notaShare,
  type VoteTally,
} from "@/lib/voting";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { doc, setDoc, serverTimestamp, getDoc, addDoc, collection } from "firebase/firestore";
import { useProgress } from "@/hooks/useProgress";

export const Route = createFileRoute("/simulator")({
  head: () => ({
    meta: [
      { title: "Voting Simulator – VoteWise" },
      { name: "description", content: "Cast a mock vote (one per user) and see live counting with NOTA tracking and winner margin." },
    ],
  }),
  component: SimulatorPage,
});

const STORAGE_TALLY = "votewise-tally";
const STORAGE_VOTED_PREFIX = "votewise-voted:";

function SimulatorPage() {
  const { user } = useAuth();
  const { setHasVoted: markVotedInProgress } = useProgress();
  const scopeKey = user?.uid ?? "guest"; // per-user OR per-session lock
  const votedKey = STORAGE_VOTED_PREFIX + scopeKey;

  const [tally, setTally] = useState<VoteTally>(() => emptyTally());
  const [voted, setVoted] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null); // candidate awaiting confirm
  const [counting, setCounting] = useState(false);
  const [loading, setLoading] = useState(true);

  // Hydrate from local storage AND server (Firestore is the source of truth when signed in)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const t = localStorage.getItem(STORAGE_TALLY);
        if (t) setTally(JSON.parse(t));
        const v = localStorage.getItem(votedKey);
        if (v) setVoted(v);

        // Server-side dup check: if signed in, prefer Firestore record
        if (user && db) {
          const snap = await getDoc(doc(db, "votes", user.uid));
          if (!cancelled && snap.exists()) {
            const cid = snap.data()?.candidateId as string | undefined;
            if (cid) {
              setVoted(cid);
              localStorage.setItem(votedKey, cid);
            }
          }
        }
      } catch { /* ignore */ }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user, votedKey]);

  useEffect(() => { localStorage.setItem(STORAGE_TALLY, JSON.stringify(tally)); }, [tally]);

  function requestVote(id: string) {
    if (voted) {
      toast.info("You've already cast your simulated vote. Reset to try again.");
      return;
    }
    setPending(id); // open confirmation
  }

  async function confirmVote() {
    if (!pending || voted) return;
    const id = pending;
    setPending(null);
    setCounting(true);

    // Animated count: stagger update
    await new Promise((r) => setTimeout(r, 700));
    const next = castVote(tally, id);
    setTally(next);
    setVoted(id);
    localStorage.setItem(votedKey, id);
    setCounting(false);
    markVotedInProgress(true); // count toward dashboard / level

    const candidate = CANDIDATES.find((c) => c.id === id);
    toast.success(candidate?.isNota ? "NOTA recorded. VVPAT slip generated." : "Vote recorded! VVPAT slip generated.");

    // Persist + audit log (non-PII: only uid + candidate + ts)
    if (user && db) {
      try {
        await setDoc(doc(db, "votes", user.uid), {
          candidateId: id,
          at: serverTimestamp(),
        });
        await addDoc(collection(db, "audit_log"), {
          uid: user.uid,
          event: "vote_cast",
          candidateId: id,
          at: serverTimestamp(),
        });
      } catch { /* ignore — local state still consistent */ }
    }
  }

  function reset() {
    setTally(emptyTally());
    setVoted(null);
    localStorage.removeItem(votedKey);
    localStorage.removeItem(STORAGE_TALLY);
    markVotedInProgress(false);
    toast.message("Simulator reset.");
  }

  const total = totalVotes(tally);
  const winnerId = leader(tally);
  const margin = winnerMargin(tally);
  const nota = notaShare(tally);
  const data = CANDIDATES.map((c) => ({
    name: c.name.split(" ")[0],
    votes: tally[c.id],
    color: c.color,
    party: c.party,
    pct: percentage(tally, c.id),
  }));
  const pendingCandidate = pending ? CANDIDATES.find((c) => c.id === pending) : null;

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold md:text-4xl">Voting Simulator</h1>
        <p className="text-muted-foreground">
          One simulated vote per {user ? "account" : "session"}. {total} vote{total === 1 ? "" : "s"} cast so far ·
          {voted && <span className="ml-1 font-medium text-primary">You've voted ✓</span>}
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {CANDIDATES.map((c) => {
          const isVoted = voted === c.id;
          const disabled = !!voted || counting || loading;
          return (
            <motion.div key={c.id} whileHover={{ y: disabled ? 0 : -4 }}>
              <Card className={`relative overflow-hidden p-5 transition ${isVoted ? "border-primary shadow-glow" : ""} ${c.isNota ? "bg-muted/30" : ""}`}>
                <div className="flex items-start justify-between">
                  <span className="text-3xl" aria-hidden>{c.symbol}</span>
                  {isVoted && <CheckCircle2 className="h-5 w-5 text-primary" />}
                </div>
                <h3 className="mt-3 text-lg font-semibold">{c.name}</h3>
                <p className="text-sm text-muted-foreground">{c.party}</p>
                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <AnimatedNumber value={tally[c.id]} className="text-2xl font-bold tabular-nums" />
                    <div className="text-xs text-muted-foreground">{percentage(tally, c.id)}%</div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => requestVote(c.id)}
                    disabled={disabled}
                    aria-label={`Vote for ${c.name}`}
                    className={c.isNota ? "" : "bg-gradient-saffron text-primary-foreground hover:opacity-95"}
                    variant={c.isNota ? "outline" : "default"}
                  >
                    <VoteIcon className="mr-1.5 h-4 w-4" /> Vote
                  </Button>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </section>

      {/* Live analytics */}
      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Live count</h3>
            <span className="text-xs text-muted-foreground">Bar shows total + %</span>
          </div>
          <div className="h-64 min-h-[16rem] w-full">
            {loading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 16, right: 8, left: -16, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="currentColor" opacity={0.6} fontSize={12} />
                  <YAxis allowDecimals={false} stroke="currentColor" opacity={0.6} fontSize={12} />
                  <Tooltip
                    contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }}
                    formatter={(value, _n, p) => {
                      const payload = (p as { payload?: { pct?: number; party?: string } } | undefined)?.payload;
                      return [`${value} votes (${payload?.pct ?? 0}%)`, payload?.party ?? ""];
                    }}
                  />
                  <Bar dataKey="votes" radius={[8, 8, 0, 0]}>
                    {data.map((d, i) => <Cell key={i} fill={d.color} />)}
                    <LabelList dataKey="pct" position="top" formatter={(v) => (typeof v === "number" && v > 0 ? `${v}%` : "")} fontSize={11} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="mb-4 text-lg font-semibold">Vote share</h3>
          <div className="h-64 min-h-[16rem] w-full">
            {loading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data} dataKey="votes" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2}>
                    {data.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </section>

      {/* Stat row: winner / margin / NOTA */}
      <section className="grid gap-3 sm:grid-cols-3">
        <StatCard
          icon={<Trophy className="h-4 w-4" />}
          label="Currently leading"
          value={winnerId ? CANDIDATES.find((c) => c.id === winnerId)?.name ?? "—" : "—"}
          tint="primary"
        />
        <StatCard
          icon={<VoteIcon className="h-4 w-4" />}
          label="Winner margin"
          value={`${margin} vote${margin === 1 ? "" : "s"}`}
          tint="accent"
        />
        <StatCard
          icon={<ShieldAlert className="h-4 w-4" />}
          label="NOTA share"
          value={`${nota}%`}
          tint="muted"
        />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <AnimatePresence>
          {winnerId && total > 0 && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
              className="flex items-center gap-3 rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3">
              <span className="text-2xl">{CANDIDATES.find((c) => c.id === winnerId)?.symbol}</span>
              <div>
                <div className="text-xs uppercase tracking-wide text-accent">Currently leading</div>
                <div className="font-semibold">{CANDIDATES.find((c) => c.id === winnerId)?.name} · {percentage(tally, winnerId)}%</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <Button variant="outline" onClick={reset}><RotateCcw className="mr-1.5 h-4 w-4" /> Reset simulator</Button>
      </div>

      <Card className="border-primary/20 bg-muted/40 p-5">
        <div className="flex items-start gap-3">
          <Cpu className="mt-0.5 h-5 w-5 text-primary" />
          <div className="space-y-2 text-sm">
            <h3 className="text-base font-semibold">How EVM counting works</h3>
            <p className="text-muted-foreground">An EVM has two units — a <strong>Ballot Unit</strong> at the booth and a <strong>Control Unit</strong> with the polling officer. When you press a button, the vote is recorded in the Control Unit and a paper slip prints in the <strong>VVPAT</strong> for verification.</p>
            <p className="text-muted-foreground">On counting day, Control Units are unsealed at the counting centre. The officer presses <em>Result</em>, and the unit displays totals per candidate. Results are aggregated round-by-round across all booths.</p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Info className="h-3.5 w-3.5" />
              {user
                ? "Your vote is locked to your account and logged for audit (anonymous to other users)."
                : "Sign in to lock your vote across devices. Otherwise it's bound to this browser session."}
            </div>
          </div>
        </div>
      </Card>

      {/* Confirmation dialog before vote submission */}
      <AlertDialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm your vote</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to vote for <strong>{pendingCandidate?.name}</strong> ({pendingCandidate?.party}).
              <br />
              <span className="mt-2 inline-block text-xs text-muted-foreground">
                You can only cast one simulated vote {user ? "per account" : "per browser session"}. This action cannot be undone unless you reset the simulator.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmVote}>Confirm vote</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/** Smoothly counts up to `value` whenever it changes. */
function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    if (display === value) return;
    const start = display;
    const diff = value - start;
    const dur = 600;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      setDisplay(Math.round(start + diff * p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, display]);
  return <span className={className}>{display}</span>;
}

function StatCard({
  icon, label, value, tint,
}: { icon: React.ReactNode; label: string; value: string; tint: "primary" | "accent" | "muted" }) {
  const tintCls =
    tint === "primary" ? "border-primary/30 bg-primary/5 text-primary"
    : tint === "accent" ? "border-accent/30 bg-accent/5 text-accent"
    : "border-border bg-muted/40 text-muted-foreground";
  return (
    <Card className={`flex items-center gap-3 p-4 ${tintCls}`}>
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-background/60">{icon}</span>
      <div>
        <div className="text-[10px] font-semibold uppercase tracking-wide">{label}</div>
        <div className="text-base font-bold text-foreground">{value}</div>
      </div>
    </Card>
  );
}
