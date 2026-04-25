import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, ArrowRight, LayoutDashboard } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { checkEligibility, eligibilitySchema, INDIAN_STATES, type EligibilityResult } from "@/lib/eligibility";
import { SpeakButton } from "@/components/SpeakButton";
import { useProgress } from "@/hooks/useProgress";

export const Route = createFileRoute("/eligibility")({
  head: () => ({
    meta: [
      { title: "Voter Eligibility Checker – VoteWise" },
      { name: "description", content: "Check whether you can vote in Indian elections and what to do next." },
    ],
  }),
  component: EligibilityPage,
});

function EligibilityPage() {
  const [age, setAge] = useState("");
  const [citizen, setCitizen] = useState(true);
  const [registered, setRegistered] = useState(false);
  const [state, setState] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EligibilityResult | null>(null);
  const { setEligibility } = useProgress();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = eligibilitySchema.safeParse({ age, citizen, state, registered });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please fill all fields correctly.");
      return;
    }
    const r = checkEligibility(parsed.data);
    setResult(r);
    // Persist to progress so it shows on the dashboard + counts toward level.
    setEligibility(r.eligible);
  }

  const summary = result ? `${result.eligible ? "You are eligible to vote." : "You are not yet eligible."} ${result.reasons.join(" ")} Next steps: ${result.nextSteps.join(" ")}` : "";

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <h1 className="text-3xl font-semibold">Eligibility Checker</h1>
        <p className="mt-1 text-sm text-muted-foreground">Answer a few questions to see if you can vote.</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate>
          <div className="space-y-2">
            <Label htmlFor="age">Your age</Label>
            <Input id="age" type="number" inputMode="numeric" min={0} max={120} required value={age}
              onChange={(e) => setAge(e.target.value)} placeholder="e.g. 21" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="state">Your state / UT</Label>
            <Select value={state} onValueChange={setState}>
              <SelectTrigger id="state"><SelectValue placeholder="Select state" /></SelectTrigger>
              <SelectContent className="max-h-72">
                {INDIAN_STATES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 p-3">
            <Label htmlFor="citizen" className="cursor-pointer">I am an Indian citizen</Label>
            <Switch id="citizen" checked={citizen} onCheckedChange={setCitizen} />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 p-3">
            <Label htmlFor="reg" className="cursor-pointer">I'm already on the electoral roll</Label>
            <Switch id="reg" checked={registered} onCheckedChange={setRegistered} />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" className="w-full bg-gradient-saffron text-primary-foreground shadow-glow hover:opacity-95">
            Check eligibility <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        </form>
      </Card>

      <AnimatePresence mode="wait">
        {result ? (
          <motion.div key="r" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Card className={`overflow-hidden p-6 ${result.eligible ? "border-accent/40" : "border-destructive/40"}`}>
              <div className="flex items-start gap-3">
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${result.eligible ? "bg-accent/15 text-accent" : "bg-destructive/15 text-destructive"}`}>
                  {result.eligible ? <CheckCircle2 className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
                </span>
                <div className="space-y-1">
                  <h2 className="text-2xl font-semibold">{result.eligible ? "You're eligible to vote 🎉" : "Not eligible yet"}</h2>
                  {result.reasons.map((r, i) => <p key={i} className="text-sm text-muted-foreground">{r}</p>)}
                </div>
              </div>
              <div className="mt-5 space-y-2">
                <h3 className="text-sm font-semibold">Next steps</h3>
                <ul className="space-y-1.5">
                  {result.nextSteps.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <SpeakButton text={summary} />
                <Link to="/dashboard">
                  <Button variant="outline" size="sm">
                    <LayoutDashboard className="mr-1.5 h-4 w-4" /> View dashboard
                  </Button>
                </Link>
              </div>
            </Card>
          </motion.div>
        ) : (
          <motion.div key="i" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex">
            <Card className="flex w-full items-center justify-center bg-gradient-hero p-8 text-center">
              <div className="max-w-sm">
                <div className="text-5xl">🪪</div>
                <h2 className="mt-3 text-xl font-semibold">Your result will appear here</h2>
                <p className="mt-2 text-sm text-muted-foreground">We don't store anything — this check runs entirely in your browser.</p>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
