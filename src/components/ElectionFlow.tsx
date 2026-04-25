import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ClipboardCheck, ShieldCheck, Megaphone, Vote, Calculator, Trophy, ArrowRight,
  HelpCircle, CheckCircle2, XCircle, Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { SpeakButton } from "./SpeakButton";
import { cn } from "@/lib/utils";
import { useProgress, type FlowStepId } from "@/hooks/useProgress";
import { QUIZZES } from "@/lib/quizzes";

interface StepDef {
  id: FlowStepId;
  icon: typeof ClipboardCheck;
  title: string;
  summary: string;
  detail: string;
  /** Tooltip help shown on the (?) icon. */
  help: string;
}

const STEPS: readonly StepDef[] = [
  {
    id: "registration",
    icon: ClipboardCheck,
    title: "Registration",
    summary: "Get your name on the electoral roll.",
    detail:
      "Eligible Indian citizens (18+) submit Form 6 to the Electoral Registration Officer. You can register online at voters.eci.gov.in. After verification you receive an EPIC (Voter ID) card.",
    help: "Registration is the gateway — without it, even an eligible citizen cannot vote.",
  },
  {
    id: "verification",
    icon: ShieldCheck,
    title: "Verification",
    summary: "Booth-Level Officers verify your details.",
    detail:
      "BLOs visit homes and cross-check identity, age and address proofs. Once verified, your name appears on the published electoral roll for your constituency.",
    help: "BLOs are appointed by the ECI for every polling booth area, typically a school teacher or local govt staffer.",
  },
  {
    id: "campaign",
    icon: Megaphone,
    title: "Campaign",
    summary: "Candidates and parties present their manifestos.",
    detail:
      "After the Model Code of Conduct kicks in, candidates campaign through rallies, debates and door-to-door outreach. The Election Commission monitors expenses and fair play.",
    help: "The Model Code of Conduct (MCC) restricts what governments and candidates can announce or do during the campaign period.",
  },
  {
    id: "voting",
    icon: Vote,
    title: "Voting",
    summary: "Cast your vote on an EVM at your polling booth.",
    detail:
      "On polling day, voters present an approved ID, get a finger inked, and press the button next to their candidate on the EVM. A VVPAT slip lets you verify your vote.",
    help: "Polling hours are usually 7 AM to 6 PM. Anyone in the queue at 6 PM is allowed to vote.",
  },
  {
    id: "counting",
    icon: Calculator,
    title: "Counting",
    summary: "EVMs are unsealed and counted under observation.",
    detail:
      "Counting happens at designated centres in the presence of candidates' agents and ECI observers. Results from each round are announced as they finish.",
    help: "A random sample of VVPAT slips per constituency is cross-checked against EVM totals to verify accuracy.",
  },
  {
    id: "results",
    icon: Trophy,
    title: "Results",
    summary: "Winners are declared constituency by constituency.",
    detail:
      "The Returning Officer issues a Certificate of Election to each winner. Final results are published on the ECI website and form the new Lok Sabha or Assembly.",
    help: "The Returning Officer is the senior bureaucrat (usually a District Collector) responsible for conducting the election in a constituency.",
  },
] as const;

export function ElectionFlow() {
  const [active, setActive] = useState(0);
  const { state, completeStep } = useProgress();
  const [picked, setPicked] = useState<number | null>(null);

  const step = STEPS[active];
  const Icon = step.icon;
  const quiz = QUIZZES[step.id];
  const isCompleted = state.completedSteps.includes(step.id);
  const previouslyCorrect = state.quizResults[step.id];
  const completedCount = state.completedSteps.length;
  const progressPct = Math.round((completedCount / STEPS.length) * 100);

  function pickAnswer(idx: number) {
    if (picked !== null) return;
    setPicked(idx);
    const correct = idx === quiz.correct;
    completeStep(step.id, correct);
  }

  function goNext() {
    setPicked(null);
    setActive((a) => Math.min(STEPS.length - 1, a + 1));
  }

  function selectStep(i: number) {
    setPicked(null);
    setActive(i);
  }

  return (
    <TooltipProvider delayDuration={150}>
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-3xl font-semibold">The Election Journey</h2>
            <p className="text-sm text-muted-foreground">
              Click any step, read the explainer, then answer a quick quiz to mark it complete.
            </p>
          </div>
          <SpeakButton text={`${step.title}. ${step.detail}`} />
        </div>

        {/* Overall journey progress */}
        <div className="space-y-2 rounded-2xl border border-border bg-card/50 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">
              Journey progress · {completedCount} / {STEPS.length} steps
            </span>
            <span className="text-muted-foreground">{progressPct}%</span>
          </div>
          <Progress value={progressPct} className="h-2" aria-label="Election Journey progress" />
        </div>

        {/* Step picker */}
        <div className="relative">
          <div className="absolute left-0 right-0 top-1/2 hidden h-px -translate-y-1/2 bg-border md:block" />
          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
            {STEPS.map((s, i) => {
              const StepIcon = s.icon;
              const isActive = i === active;
              const stepDone = state.completedSteps.includes(s.id);
              return (
                <li key={s.title}>
                  <button
                    onClick={() => selectStep(i)}
                    className={cn(
                      "group relative flex w-full flex-col items-center gap-2 rounded-2xl border bg-card p-3 text-center transition",
                      "hover:-translate-y-0.5 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                      isActive ? "border-primary shadow-glow" : "border-border",
                    )}
                    aria-pressed={isActive}
                    aria-label={`Step ${i + 1}: ${s.title}${stepDone ? " (completed)" : ""}`}
                  >
                    {stepDone && (
                      <span className="absolute right-2 top-2 rounded-full bg-leaf/20 p-0.5 text-leaf">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <span className={cn(
                      "grid h-11 w-11 place-items-center rounded-xl transition",
                      isActive ? "bg-gradient-saffron text-primary-foreground" : "bg-muted text-foreground",
                    )}>
                      <StepIcon className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-semibold">{s.title}</span>
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground">Step {i + 1}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Active step detail + quiz */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <Card className="overflow-hidden border-primary/20 p-6 shadow-soft">
              <div className="flex items-start gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-saffron text-primary-foreground shadow-glow">
                  <Icon className="h-7 w-7" />
                </span>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-2xl font-semibold">{step.title}</h3>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          aria-label={`Help for ${step.title}`}
                          className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <HelpCircle className="h-4 w-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="right" className="max-w-xs">
                        <p className="text-xs">{step.help}</p>
                      </TooltipContent>
                    </Tooltip>
                    {isCompleted && (
                      <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-leaf/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-leaf">
                        <CheckCircle2 className="h-3 w-3" /> Completed
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-primary">{step.summary}</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">{step.detail}</p>
                </div>
              </div>

              {/* Quiz block */}
              <div className="mt-6 rounded-2xl border border-border bg-muted/30 p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-accent">
                  <Sparkles className="h-3.5 w-3.5" /> Quick Quiz
                </div>
                <p className="text-sm font-medium">{quiz.q}</p>
                <div className="mt-3 grid gap-2">
                  {quiz.options.map((opt, idx) => {
                    const isPicked = picked === idx;
                    const isCorrectChoice = idx === quiz.correct;
                    const showResult = picked !== null;
                    return (
                      <button
                        key={opt}
                        onClick={() => pickAnswer(idx)}
                        disabled={picked !== null}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-lg border bg-background px-3 py-2 text-left text-sm transition",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                          !showResult && "hover:border-primary",
                          showResult && isCorrectChoice && "border-leaf bg-leaf/10",
                          showResult && isPicked && !isCorrectChoice && "border-destructive bg-destructive/10",
                          showResult && !isPicked && !isCorrectChoice && "opacity-60",
                        )}
                        aria-label={`Answer: ${opt}`}
                      >
                        <span>{opt}</span>
                        {showResult && isCorrectChoice && <CheckCircle2 className="h-4 w-4 text-leaf" />}
                        {showResult && isPicked && !isCorrectChoice && <XCircle className="h-4 w-4 text-destructive" />}
                      </button>
                    );
                  })}
                </div>

                {picked !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3 rounded-lg border border-border bg-background p-3 text-sm"
                  >
                    <p className="font-semibold">
                      {picked === quiz.correct ? "Correct! 🎉" : "Not quite."}
                    </p>
                    <p className="mt-1 text-muted-foreground">{quiz.explanation}</p>
                  </motion.div>
                )}

                {picked === null && previouslyCorrect !== undefined && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    You've already answered this {previouslyCorrect ? "correctly ✓" : "(try again)"} previously.
                  </p>
                )}
              </div>

              {/* Next-step CTA */}
              <div className="mt-5 flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  {active < STEPS.length - 1
                    ? `Up next: ${STEPS[active + 1].title}`
                    : "You've reached the final step!"}
                </p>
                {active < STEPS.length - 1 && (
                  <Button onClick={goNext} variant="outline" size="sm">
                    Next: {STEPS[active + 1].title} <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                )}
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>
      </section>
    </TooltipProvider>
  );
}
