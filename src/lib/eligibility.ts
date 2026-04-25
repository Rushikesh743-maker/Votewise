// Pure logic for the eligibility checker. Tested in eligibility.test.ts.
import { z } from "zod";

export const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat",
  "Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh",
  "Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab",
  "Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand",
  "West Bengal","Delhi","Jammu & Kashmir","Ladakh","Puducherry","Chandigarh",
  "Andaman & Nicobar","Dadra & Nagar Haveli and Daman & Diu","Lakshadweep",
] as const;

export const eligibilitySchema = z.object({
  age: z.coerce.number().int().min(0).max(120),
  citizen: z.boolean(),
  state: z.string().min(1),
  registered: z.boolean(),
});

export type EligibilityInput = z.infer<typeof eligibilitySchema>;

export interface EligibilityResult {
  eligible: boolean;
  reasons: string[];
  nextSteps: string[];
}

export function checkEligibility(input: EligibilityInput): EligibilityResult {
  const reasons: string[] = [];
  const nextSteps: string[] = [];

  if (!input.citizen) {
    reasons.push("Only Indian citizens can vote in Indian elections.");
    nextSteps.push("Voting is restricted to Indian citizens under Article 326.");
    return { eligible: false, reasons, nextSteps };
  }

  if (input.age < 18) {
    reasons.push(`You must be at least 18 years old. You are ${input.age}.`);
    nextSteps.push("You can register as a voter once you turn 18.");
    return { eligible: false, reasons, nextSteps };
  }

  if (!input.registered) {
    reasons.push("You meet the criteria but are not yet registered.");
    nextSteps.push("Register at voters.eci.gov.in (Form 6) with proof of age, address, and citizenship.");
    nextSteps.push(`Visit your local Electoral Registration Officer in ${input.state}.`);
    return { eligible: false, reasons, nextSteps };
  }

  reasons.push(`You are ${input.age}, an Indian citizen, and registered in ${input.state}.`);
  nextSteps.push("Carry your EPIC (Voter ID) or an approved photo ID on polling day.");
  nextSteps.push("Find your polling booth on the ECI voter portal before election day.");
  return { eligible: true, reasons, nextSteps };
}
