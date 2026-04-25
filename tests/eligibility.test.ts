import { describe, it, expect } from "vitest";
import { checkEligibility } from "../src/lib/eligibility";

describe("checkEligibility", () => {
  it("rejects non-citizens immediately", () => {
    const r = checkEligibility({ age: 30, citizen: false, state: "Delhi", registered: true });
    expect(r.eligible).toBe(false);
    expect(r.reasons.join(" ")).toMatch(/Indian citizens/i);
  });

  it("rejects under-18 citizens", () => {
    const r = checkEligibility({ age: 17, citizen: true, state: "Karnataka", registered: false });
    expect(r.eligible).toBe(false);
    expect(r.reasons[0]).toMatch(/at least 18/i);
  });

  it("flags eligible-but-unregistered", () => {
    const r = checkEligibility({ age: 22, citizen: true, state: "Bihar", registered: false });
    expect(r.eligible).toBe(false);
    expect(r.nextSteps.join(" ")).toMatch(/Form 6/);
  });

  it("approves registered adult citizens", () => {
    const r = checkEligibility({ age: 40, citizen: true, state: "Tamil Nadu", registered: true });
    expect(r.eligible).toBe(true);
    expect(r.nextSteps.join(" ")).toMatch(/EPIC|polling booth/i);
  });

  it("handles boundary at exactly 18", () => {
    const r = checkEligibility({ age: 18, citizen: true, state: "Goa", registered: true });
    expect(r.eligible).toBe(true);
  });
});
