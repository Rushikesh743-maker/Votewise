import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Bot, Vote, ScrollText, CalendarDays, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ElectionFlow } from "@/components/ElectionFlow";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VoteWise – Learn How Indian Elections Work" },
      { name: "description", content: "Interactive guide to Indian elections with AI assistant, voting simulator, eligibility checker, and timeline." },
    ],
  }),
  component: HomePage,
});

const FEATURES = [
  { to: "/simulator",   icon: Vote,         title: "Voting Simulator",  desc: "Cast a mock vote and watch live counting on charts." },
  { to: "/eligibility", icon: ScrollText,   title: "Eligibility Check", desc: "Find out if you can vote and what to do next." },
  { to: "/timeline",    icon: CalendarDays, title: "Election Timeline", desc: "Key dates from notification to results day." },
  { to: "/chat",        icon: Bot,          title: "Ask the AI",        desc: "Plain-language answers powered by Google Gemini." },
] as const;

function HomePage() {
  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="overflow-hidden rounded-3xl bg-gradient-hero p-8 shadow-soft md:p-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl"
        >
          <span className="inline-flex items-center rounded-full border border-primary/30 bg-background/60 px-3 py-1 text-xs font-medium text-primary">
            🗳️ Election Education Assistant
          </span>
          <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-6xl">
            Understand <span className="bg-gradient-saffron bg-clip-text text-transparent">Indian elections</span>, step by step.
          </h1>
          <p className="mt-4 max-w-xl text-base text-muted-foreground md:text-lg">
            From registration to result day, VoteWise walks you through how voting works — with an AI assistant, a live simulator, and an eligibility checker.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/simulator">
              <Button size="lg" className="bg-gradient-saffron text-primary-foreground shadow-glow hover:opacity-95">
                Try the simulator <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/chat">
              <Button size="lg" variant="outline">Ask a question</Button>
            </Link>
          </div>
        </motion.div>
      </section>

      <ElectionFlow />

      {/* Feature grid */}
      <section className="space-y-6">
        <h2 className="text-3xl font-semibold">Explore the toolkit</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <Link key={f.to} to={f.to} className="group">
                <Card className="h-full p-5 transition hover:-translate-y-1 hover:shadow-soft">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-muted text-primary transition group-hover:bg-gradient-saffron group-hover:text-primary-foreground">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
                  <span className="mt-3 inline-flex items-center text-sm font-medium text-accent">
                    Open <ArrowRight className="ml-1 h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
