// Quiz questions for each step of the Election Journey. Pure data — UI lives
// in ElectionFlow.tsx. Each question has 3 options, one correct, with an
// explanation shown after the user picks an answer.

import type { FlowStepId } from "@/hooks/useProgress";

export interface QuizQuestion {
  q: string;
  options: string[];
  /** Index of the correct option. */
  correct: number;
  /** Why the correct answer is right (shown after picking). */
  explanation: string;
}

export const QUIZZES: Record<FlowStepId, QuizQuestion> = {
  registration: {
    q: "Which form do new voters submit to register on the electoral roll?",
    options: ["Form 6", "Form 8", "Form 12D"],
    correct: 0,
    explanation:
      "Form 6 is for new enrolment. Form 8 is for corrections/transfers, and Form 12D is for postal ballot requests.",
  },
  verification: {
    q: "Who visits your home to verify your voter registration details?",
    options: ["The Returning Officer", "A Booth-Level Officer (BLO)", "An ECI observer"],
    correct: 1,
    explanation:
      "The BLO is the ground-level ECI staffer who cross-checks identity, age and address proof before your name is added to the roll.",
  },
  campaign: {
    q: "When does the Model Code of Conduct come into effect?",
    options: [
      "On polling day",
      "When election dates are announced by the ECI",
      "After results are declared",
    ],
    correct: 1,
    explanation:
      "The MCC kicks in the moment the ECI announces the schedule and remains in force until the results are declared.",
  },
  voting: {
    q: "What does VVPAT do during voting?",
    options: [
      "Counts votes electronically",
      "Prints a paper slip showing your selected candidate for verification",
      "Records your fingerprint",
    ],
    correct: 1,
    explanation:
      "VVPAT prints a paper slip with your candidate's serial, name, and symbol — visible for 7 seconds — then drops it into a sealed box for audit.",
  },
  counting: {
    q: "Where are EVMs counted on counting day?",
    options: [
      "At each polling booth",
      "At designated counting centres under ECI observation",
      "At the Election Commission's headquarters in Delhi",
    ],
    correct: 1,
    explanation:
      "Control Units are transported to centralised counting centres in each constituency and unsealed in the presence of candidates' agents and ECI observers.",
  },
  results: {
    q: "What document does the Returning Officer issue to the winning candidate?",
    options: [
      "Voter ID Card",
      "Certificate of Election",
      "Form 7A",
    ],
    correct: 1,
    explanation:
      "The Returning Officer issues a Certificate of Election to each winner — this is the official proof needed to be sworn in as MP/MLA.",
  },
};
