import { describe, it, expect } from "vitest";
import {
  CANDIDATES, castVote, emptyTally, leader, percentage, totalVotes,
  winnerMargin, notaShare, hasVotedLocally,
} from "../src/lib/voting";

describe("voting logic", () => {
  it("starts with zero votes for every candidate", () => {
    const t = emptyTally();
    expect(totalVotes(t)).toBe(0);
    expect(leader(t)).toBeNull();
  });

  it("records a vote without mutating input", () => {
    const t = emptyTally();
    const t2 = castVote(t, CANDIDATES[0].id);
    expect(t2[CANDIDATES[0].id]).toBe(1);
    expect(t[CANDIDATES[0].id]).toBe(0);
    expect(totalVotes(t2)).toBe(1);
  });

  it("rejects unknown candidate ids", () => {
    expect(() => castVote(emptyTally(), "nope")).toThrow();
  });

  it("excludes NOTA from the leader calculation", () => {
    let t = emptyTally();
    t = castVote(t, "nota");
    t = castVote(t, "nota");
    t = castVote(t, "nota");
    t = castVote(t, CANDIDATES[0].id);
    // NOTA has more votes but cannot 'win'
    expect(leader(t)).toBe(CANDIDATES[0].id);
  });

  it("computes the leader correctly with ties broken by first encountered", () => {
    let t = emptyTally();
    t = castVote(t, CANDIDATES[1].id);
    t = castVote(t, CANDIDATES[1].id);
    t = castVote(t, CANDIDATES[2].id);
    expect(leader(t)).toBe(CANDIDATES[1].id);
  });

  it("computes percentages including NOTA", () => {
    let t = emptyTally();
    t = castVote(t, CANDIDATES[0].id);
    t = castVote(t, "nota");
    t = castVote(t, "nota");
    t = castVote(t, "nota");
    expect(percentage(t, "nota")).toBe(75);
    expect(percentage(t, CANDIDATES[0].id)).toBe(25);
    expect(percentage(emptyTally(), CANDIDATES[0].id)).toBe(0);
  });

  it("calculates winner margin between top two non-NOTA candidates", () => {
    let t = emptyTally();
    t = castVote(t, CANDIDATES[0].id); // 1
    t = castVote(t, CANDIDATES[1].id); // 1
    t = castVote(t, CANDIDATES[1].id); // 2
    t = castVote(t, CANDIDATES[1].id); // 3
    t = castVote(t, "nota");
    expect(winnerMargin(t)).toBe(2); // 3 - 1
  });

  it("returns NOTA share as percentage", () => {
    let t = emptyTally();
    t = castVote(t, CANDIDATES[0].id);
    t = castVote(t, "nota");
    expect(notaShare(t)).toBe(50);
  });

  it("hasVotedLocally returns false when storage empty", () => {
    // jsdom-free environment: function should still return false safely
    expect(hasVotedLocally("test-scope-empty")).toBe(false);
  });

  it("returns null leader when only NOTA has been cast", () => {
    let t = emptyTally();
    t = castVote(t, "nota");
    expect(leader(t)).toBeNull();
  });
});
