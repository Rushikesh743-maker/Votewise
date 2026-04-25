// Pure voting tally logic. Tested in voting.test.ts.
// Includes NOTA (None Of The Above) as a first-class candidate.
export interface Candidate {
  id: string;
  name: string;
  party: string;
  symbol: string;
  color: string;
  /** True for the special NOTA option. */
  isNota?: boolean;
}

export const CANDIDATES: Candidate[] = [
  { id: "c1", name: "Aarav Sharma",  party: "Progress Front",     symbol: "🌱", color: "var(--leaf)" },
  { id: "c2", name: "Priya Iyer",    party: "Unity Alliance",     symbol: "🪔", color: "var(--saffron)" },
  { id: "c3", name: "Rohan Khan",    party: "People's Voice",     symbol: "📘", color: "var(--sky)" },
  { id: "c4", name: "Meera Das",     party: "Independent",        symbol: "⭐", color: "oklch(0.6 0.2 320)" },
  { id: "nota", name: "NOTA",        party: "None Of The Above",  symbol: "🚫", color: "oklch(0.55 0.02 260)", isNota: true },
];

export type VoteTally = Record<string, number>;

export function emptyTally(candidates: Candidate[] = CANDIDATES): VoteTally {
  return Object.fromEntries(candidates.map((c) => [c.id, 0]));
}

export function castVote(tally: VoteTally, candidateId: string): VoteTally {
  if (!(candidateId in tally)) throw new Error("Invalid candidate");
  return { ...tally, [candidateId]: tally[candidateId] + 1 };
}

export function totalVotes(tally: VoteTally): number {
  return Object.values(tally).reduce((a, b) => a + b, 0);
}

/** Returns winner among non-NOTA candidates only (NOTA cannot "win" elections). */
export function leader(tally: VoteTally, candidates: Candidate[] = CANDIDATES): string | null {
  const validIds = new Set(candidates.filter((c) => !c.isNota).map((c) => c.id));
  let max = -1;
  let winner: string | null = null;
  for (const [id, count] of Object.entries(tally)) {
    if (!validIds.has(id)) continue;
    if (count > max) { max = count; winner = id; }
  }
  return max > 0 ? winner : null;
}

export function percentage(tally: VoteTally, candidateId: string): number {
  const total = totalVotes(tally);
  if (total === 0) return 0;
  return Math.round((tally[candidateId] / total) * 1000) / 10;
}

/** Vote margin between the winner and runner-up (excluding NOTA). 0 if tied or no votes. */
export function winnerMargin(tally: VoteTally, candidates: Candidate[] = CANDIDATES): number {
  const validIds = new Set(candidates.filter((c) => !c.isNota).map((c) => c.id));
  const counts = Object.entries(tally)
    .filter(([id]) => validIds.has(id))
    .map(([, n]) => n)
    .sort((a, b) => b - a);
  if (counts.length < 2) return counts[0] ?? 0;
  return counts[0] - counts[1];
}

/** NOTA share as a percentage of total votes (0 if no votes). */
export function notaShare(tally: VoteTally, candidates: Candidate[] = CANDIDATES): number {
  const nota = candidates.find((c) => c.isNota);
  if (!nota) return 0;
  return percentage(tally, nota.id);
}

/** Has this user/session already voted? Reads localStorage flag set by the simulator. */
export function hasVotedLocally(scopeKey: string): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(localStorage.getItem(`votewise-voted:${scopeKey}`));
}
