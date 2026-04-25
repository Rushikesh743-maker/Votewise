import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Trophy, Sparkles, GraduationCap, ClipboardCheck, Vote, ShieldCheck,
  ArrowRight, RotateCcw,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { useProgress, FLOW_STEP_IDS, type FlowStepId } from "@/hooks/useProgress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Your Dashboard – VoteWise" },
      { name: "description", content: "Track your election-literacy progress, quiz score, and next steps." },
    ],
  }),
  component: DashboardPage,
});

const STEP_LABELS: Record<FlowStepId, string> = {
  registration: "Registration",
  verification: "Verification",
  campaign: "Campaign",
  voting: "Voting",
  counting: "Counting",
  results: "Results",
};

function DashboardPage() {
  const { user, ready } = useAuth();
  const { state, level, reset } = useProgress();

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Your Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {ready && user
              ? `Signed in as ${user.email}. Your progress syncs across devices.`
              : "You're using a local session — sign in to sync progress across devices."}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={reset}>
          <RotateCcw className="mr-1.5 h-4 w-4" /> Reset progress
        </Button>
      </header>

      {/* Level + progress hero */}
      <Card className="overflow-hidden border-primary/30 bg-gradient-hero p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-saffron text-primary-foreground shadow-glow">
              <LevelIcon level={level.level} />
            </span>
            <div>
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Current level</div>
              <div className="text-2xl font-bold">{level.level}</div>
              <div className="mt-0.5 text-sm text-muted-foreground">{level.nextMilestone}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold tabular-nums text-primary">{level.percent}%</div>
            <div className="text-xs text-muted-foreground">overall</div>
          </div>
        </div>
        <div className="mt-4">
          <Progress value={level.percent} className="h-2.5" aria-label="Overall election-literacy progress" />
        </div>
      </Card>

      {/* Stat tiles */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          icon={<ClipboardCheck className="h-5 w-5" />}
          label="Journey steps"
          value={`${state.completedSteps.length} / ${FLOW_STEP_IDS.length}`}
          tint="primary"
        />
        <StatTile
          icon={<Sparkles className="h-5 w-5" />}
          label="Quizzes correct"
          value={`${level.correctQuizzes} / ${FLOW_STEP_IDS.length}`}
          tint="accent"
        />
        <StatTile
          icon={<ShieldCheck className="h-5 w-5" />}
          label="Eligibility check"
          value={state.eligibility ? (state.eligibility.eligible ? "Eligible ✓" : "Not yet") : "Not run"}
          tint={state.eligibility?.eligible ? "leaf" : "muted"}
        />
        <StatTile
          icon={<Vote className="h-5 w-5" />}
          label="Simulated vote"
          value={state.hasVoted ? "Cast ✓" : "Pending"}
          tint={state.hasVoted ? "leaf" : "muted"}
        />
      </section>

      {/* Resume / Next steps */}
      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="text-base font-semibold">Resume where you left off</h3>
          {level.nextStep ? (
            <>
              <p className="mt-1 text-sm text-muted-foreground">
                Next stop on your journey: <strong className="text-foreground">{STEP_LABELS[level.nextStep]}</strong>.
              </p>
              <Link to="/" className="mt-4 inline-block">
                <Button className="bg-gradient-saffron text-primary-foreground hover:opacity-95">
                  Continue journey <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
            </>
          ) : (
            <>
              <p className="mt-1 text-sm text-muted-foreground">You've completed every step of the Election Journey. 🎉</p>
              {!state.hasVoted && (
                <Link to="/simulator" className="mt-4 inline-block">
                  <Button className="bg-gradient-saffron text-primary-foreground hover:opacity-95">
                    Cast your simulated vote <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              )}
            </>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="text-base font-semibold">Steps completed</h3>
          <ul className="mt-3 space-y-2">
            {FLOW_STEP_IDS.map((id) => {
              const done = state.completedSteps.includes(id);
              const correct = state.quizResults[id];
              return (
                <li key={id} className="flex items-center justify-between text-sm">
                  <span className={cn(done ? "text-foreground" : "text-muted-foreground")}>
                    {STEP_LABELS[id]}
                  </span>
                  <span className="text-xs">
                    {done ? (
                      <span className={cn(
                        "rounded-full px-2 py-0.5",
                        correct ? "bg-leaf/15 text-leaf" : correct === false ? "bg-destructive/15 text-destructive" : "bg-muted text-muted-foreground",
                      )}>
                        {correct === true ? "Correct ✓" : correct === false ? "Quiz failed" : "Read"}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
      </section>

      {/* Quick actions */}
      <section className="grid gap-3 sm:grid-cols-3">
        <ActionLink to="/eligibility" label="Check eligibility" icon={<ShieldCheck className="h-4 w-4" />} />
        <ActionLink to="/simulator" label="Try the simulator" icon={<Vote className="h-4 w-4" />} />
        <ActionLink to="/chat" label="Ask the assistant" icon={<Sparkles className="h-4 w-4" />} />
      </section>
    </div>
  );
}

function LevelIcon({ level }: { level: "Beginner" | "Aware" | "Expert" }) {
  if (level === "Expert") return <Trophy className="h-7 w-7" />;
  if (level === "Aware") return <Sparkles className="h-7 w-7" />;
  return <GraduationCap className="h-7 w-7" />;
}

function StatTile({
  icon, label, value, tint,
}: { icon: React.ReactNode; label: string; value: string; tint: "primary" | "accent" | "leaf" | "muted" }) {
  const tintCls =
    tint === "primary" ? "border-primary/30 bg-primary/5"
    : tint === "accent" ? "border-accent/30 bg-accent/5"
    : tint === "leaf" ? "border-leaf/40 bg-leaf/5"
    : "border-border bg-muted/30";
  return (
    <motion.div whileHover={{ y: -2 }}>
      <Card className={`p-4 ${tintCls}`}>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {icon} {label}
        </div>
        <div className="mt-2 text-2xl font-bold">{value}</div>
      </Card>
    </motion.div>
  );
}

function ActionLink({ to, label, icon }: { to: "/eligibility" | "/simulator" | "/chat"; label: string; icon: React.ReactNode }) {
  return (
    <Link to={to} className="group">
      <Card className="flex items-center justify-between p-4 transition hover:border-primary hover:shadow-soft">
        <span className="flex items-center gap-2 text-sm font-medium">{icon} {label}</span>
        <ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
      </Card>
    </Link>
  );
}
