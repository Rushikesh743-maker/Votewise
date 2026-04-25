import { describe, it, expect } from "vitest";
import { findVerifiedAnswer, getSuggestions, VERIFIED_ANSWERS } from "../src/lib/verifiedAnswers";
import { sanitizeInput } from "../src/lib/gemini";

describe("verified answers (hybrid chat lookup)", () => {
  it("matches eligibility questions", () => {
    const a = findVerifiedAnswer("Am I eligible to vote?");
    expect(a?.id).toBe("eligibility");
  });

  it("matches document questions with varied phrasing", () => {
    expect(findVerifiedAnswer("What documents do I need?")?.id).toBe("documents");
    expect(findVerifiedAnswer("Which ID proof should I bring?")?.id).toBe("documents");
  });

  it("matches EVM/VVPAT questions", () => {
    expect(findVerifiedAnswer("How does VVPAT work?")?.id).toBe("evm-vvpat");
    expect(findVerifiedAnswer("Tell me about the EVM")?.id).toBe("evm-vvpat");
  });

  it("returns null for unrelated free-form questions", () => {
    expect(findVerifiedAnswer("What's the weather in Mumbai?")).toBeNull();
    expect(findVerifiedAnswer("Tell me a joke")).toBeNull();
  });

  it("returns null for empty input", () => {
    expect(findVerifiedAnswer("")).toBeNull();
    expect(findVerifiedAnswer("   ")).toBeNull();
  });

  it("returns the requested number of suggestion chips", () => {
    expect(getSuggestions(3)).toHaveLength(3);
    expect(getSuggestions(20).length).toBe(VERIFIED_ANSWERS.length);
  });

  it("every verified answer is non-empty markdown", () => {
    for (const a of VERIFIED_ANSWERS) {
      expect(a.answer.length).toBeGreaterThan(50);
      expect(a.suggestion.length).toBeGreaterThan(5);
    }
  });
});

describe("input sanitization (security hardening)", () => {
  it("strips control characters", () => {
    expect(sanitizeInput("hello\x00\x07world")).toBe("hello world");
  });

  it("strips inline script tags", () => {
    expect(sanitizeInput('Hi <script>alert(1)</script> there')).not.toMatch(/<script/i);
  });

  it("strips javascript: URIs", () => {
    expect(sanitizeInput("click javascript:alert(1)")).not.toMatch(/javascript:/i);
  });

  it("strips inline event handlers", () => {
    expect(sanitizeInput('test onclick=foo onerror=bar')).not.toMatch(/on\w+\s*=/i);
  });

  it("caps length at 1000 characters", () => {
    const long = "a".repeat(2000);
    expect(sanitizeInput(long)).toHaveLength(1000);
  });

  it("collapses whitespace", () => {
    expect(sanitizeInput("hello    \n\n   world")).toBe("hello world");
  });
});
