// Verified, hand-curated answers for the most common Indian-election questions.
// Used by the hybrid chat: try a keyword/intent match first, fall back to Gemini.
// Sourced from the Election Commission of India (eci.gov.in) public guidelines.

export interface VerifiedAnswer {
  id: string;
  /** Keywords (lowercased) — if ALL words in any group are present, it's a match. */
  triggers: string[][];
  /** Short label shown as a quick suggestion chip. */
  suggestion: string;
  answer: string;
}

export const VERIFIED_ANSWERS: VerifiedAnswer[] = [
  {
    id: "eligibility",
    suggestion: "Am I eligible to vote?",
    triggers: [["eligible"], ["who", "can", "vote"], ["age", "vote"], ["minimum", "age"]],
    answer:
      "**You are eligible to vote in India if:**\n\n" +
      "- You are an **Indian citizen**\n" +
      "- You are **18 years or older** on the qualifying date (1 January of the year)\n" +
      "- You are a **resident** of the constituency where you want to vote\n" +
      "- Your name is on the **electoral roll** for that constituency\n\n" +
      "You are not eligible if you have been declared of unsound mind by a court, " +
      "or disqualified due to corrupt electoral practices.\n\n" +
      "_Source: Article 326, Constitution of India · Representation of the People Act, 1950._",
  },
  {
    id: "documents",
    suggestion: "What documents do I need at the polling booth?",
    triggers: [["document"], ["documents"], ["id", "proof"], ["what", "carry"], ["polling", "booth", "id"], ["which", "id"], ["bring"]],
    answer:
      "**At the polling booth, carry your EPIC (Voter ID).** If you don't have it, the ECI accepts these alternative photo IDs:\n\n" +
      "1. Aadhaar Card\n" +
      "2. PAN Card\n" +
      "3. Passport\n" +
      "4. Driving Licence\n" +
      "5. Service ID card (Central/State Govt, PSU, public ltd. companies)\n" +
      "6. Passbook with photo (bank/post office)\n" +
      "7. Smart card issued by RGI under NPR\n" +
      "8. MGNREGA job card\n" +
      "9. Health Insurance Smart Card (Ministry of Labour)\n" +
      "10. Pension document with photo\n" +
      "11. Official ID card for MPs/MLAs/MLCs\n" +
      "12. Unique Disability ID (UDID) card\n\n" +
      "Your name **must** already be on the electoral roll — an ID alone doesn't let you vote.",
  },
  {
    id: "register",
    suggestion: "How do I register as a first-time voter?",
    triggers: [["register"], ["form", "6"], ["new", "voter"], ["first", "time"], ["enroll"]],
    answer:
      "**To register as a new voter:**\n\n" +
      "1. Visit **voters.eci.gov.in** (or use the Voter Helpline app).\n" +
      "2. Sign up and fill **Form 6** — submit a photo, age proof, and address proof.\n" +
      "3. A **Booth-Level Officer (BLO)** verifies your details at your address.\n" +
      "4. Once approved, your **EPIC (Voter ID card)** is issued and your name appears on the roll.\n\n" +
      "Processing usually takes 2–4 weeks. You can track status online with your reference ID.",
  },
  {
    id: "evm-vvpat",
    suggestion: "How does the EVM and VVPAT work?",
    triggers: [["evm"], ["vvpat"], ["how", "vote"], ["voting", "machine"]],
    answer:
      "**EVM = Electronic Voting Machine.** It has two parts:\n\n" +
      "- **Ballot Unit** — placed in the voting compartment. Has buttons next to candidate names/symbols.\n" +
      "- **Control Unit** — kept with the polling officer; releases one ballot at a time.\n\n" +
      "**VVPAT (Voter Verifiable Paper Audit Trail)** sits next to the Ballot Unit. " +
      "When you press your candidate's button:\n\n" +
      "1. The vote is recorded electronically in the Control Unit.\n" +
      "2. The VVPAT prints a paper slip showing your candidate's serial number, name, and symbol.\n" +
      "3. The slip is visible through a window for **7 seconds**, then drops into a sealed box.\n\n" +
      "On counting day, EVMs are tallied and a random sample of VVPAT slips is cross-checked.",
  },
  {
    id: "find-booth",
    suggestion: "How do I find my polling booth?",
    triggers: [["find", "booth"], ["polling", "station"], ["where", "vote"], ["my", "booth"]],
    answer:
      "**Find your polling booth in 3 ways:**\n\n" +
      "1. Visit **electoralsearch.eci.gov.in** and search by EPIC number, name, or mobile.\n" +
      "2. Use the **Voter Helpline app** (Android/iOS) — Search → 'Know Your Polling Station'.\n" +
      "3. SMS **`ECI <space> EPIC_NO`** to **1950**.\n\n" +
      "Your booth is assigned based on your registered address. Polling hours are usually **7 AM to 6 PM**.",
  },
  {
    id: "nota",
    suggestion: "What is NOTA?",
    triggers: [["nota"], ["none", "above"]],
    answer:
      "**NOTA = None Of The Above.** Introduced by the Supreme Court in 2013, it's the last button on every EVM.\n\n" +
      "- Choosing NOTA records your **rejection of all candidates** while keeping your vote secret.\n" +
      "- NOTA votes are **counted and reported**, but currently do **not** affect the result — the candidate with the most valid votes still wins, even if NOTA gets more.\n" +
      "- It's a way to express dissent while still participating.",
  },
  {
    id: "postal",
    suggestion: "Can I vote by post?",
    triggers: [["postal", "ballot"], ["vote", "post"], ["absentee"]],
    answer:
      "**Postal ballots** are available to specific groups:\n\n" +
      "- Service voters (armed forces, paramilitary, govt staff posted abroad)\n" +
      "- Voters on election duty\n" +
      "- Persons with disabilities (PwD) and senior citizens above **85 years** (on request, via Form 12D)\n" +
      "- Voters in essential services (notified by ECI)\n" +
      "- Voters under preventive detention\n\n" +
      "General voters living away from their constituency must travel to vote in person — proxy voting is not allowed (except for service voters' spouses).",
  },
  {
    id: "secret",
    suggestion: "Is my vote really secret?",
    triggers: [["secret", "vote"], ["anonymous"], ["privacy", "vote"]],
    answer:
      "**Yes — the secrecy of your vote is protected by law** (Section 94, Representation of the People Act, 1951).\n\n" +
      "- The voting compartment is screened so no one can see which button you press.\n" +
      "- The EVM records votes in random order, not in the order they were cast.\n" +
      "- VVPAT slips drop into a sealed box and are only opened during audits.\n" +
      "- Polling officers cannot ask whom you voted for.\n\n" +
      "Violating vote secrecy is a punishable offence.",
  },
];

/** Lowercase + collapse whitespace for matching. */
function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Try to match a verified answer. Returns null if no confident match.
 * Match rule: every word in at least one trigger group must appear in the query.
 */
export function findVerifiedAnswer(query: string): VerifiedAnswer | null {
  const q = norm(query);
  if (!q) return null;
  const words = new Set(q.split(" "));
  for (const entry of VERIFIED_ANSWERS) {
    for (const group of entry.triggers) {
      if (group.every((w) => words.has(w))) return entry;
    }
  }
  return null;
}

/** First N suggestions for the chat empty-state chips. */
export function getSuggestions(n = 4): VerifiedAnswer[] {
  return VERIFIED_ANSWERS.slice(0, n);
}
