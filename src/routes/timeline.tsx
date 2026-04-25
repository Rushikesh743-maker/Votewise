import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { CalendarDays, Megaphone, Vote, ListChecks, Trophy, FileText, Clock } from "lucide-react";

export const Route = createFileRoute("/timeline")({
  head: () => ({
    meta: [
      { title: "Election Timeline – VoteWise" },
      { name: "description", content: "Key phases of an Indian general election from notification to result day, plus a live countdown to polling day." },
    ],
  }),
  component: TimelinePage,
});

// Demo upcoming polling day — replace with the official ECI-announced date.
// Picks the next April 19th from today so the countdown is always meaningful.
function getNextPollingDay(): Date {
  const now = new Date();
  const year = now.getMonth() > 3 || (now.getMonth() === 3 && now.getDate() > 19) ? now.getFullYear() + 1 : now.getFullYear();
  return new Date(Date.UTC(year, 3, 19, 1, 30, 0)); // 7:00 AM IST
}

interface TimeLeft { days: number; hours: number; minutes: number; seconds: number; past: boolean }

function diff(target: Date): TimeLeft {
  const ms = target.getTime() - Date.now();
  if (ms <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, past: true };
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  const minutes = Math.floor((ms % 3_600_000) / 60_000);
  const seconds = Math.floor((ms % 60_000) / 1000);
  return { days, hours, minutes, seconds, past: false };
}

const PHASES = [
  { icon: FileText,    title: "Notification",         when: "Day 0",        desc: "ECI issues the official notification; the Model Code of Conduct (MCC) takes effect.", color: "var(--saffron)" },
  { icon: ListChecks,  title: "Nomination filing",    when: "Days 1–7",     desc: "Candidates submit nomination papers, affidavits, and security deposits.", color: "var(--leaf)" },
  { icon: Megaphone,   title: "Scrutiny & withdrawal", when: "Days 8–10",   desc: "Returning Officer scrutinises papers; candidates may withdraw.", color: "var(--sky)" },
  { icon: CalendarDays,title: "Campaign period",      when: "Days 11–28",   desc: "Public rallies, debates, and door-to-door outreach. Silence period 48 hours before poll.", color: "oklch(0.65 0.18 320)" },
  { icon: Vote,        title: "Polling day",          when: "Day 29",       desc: "Voters cast their ballots on EVMs at assigned booths between 7 AM and 6 PM.", color: "var(--saffron)" },
  { icon: Trophy,      title: "Counting & results",   when: "Day 32",       desc: "EVMs are unsealed; results are declared constituency by constituency.", color: "var(--leaf)" },
] as const;

function TimelinePage() {
  const [target] = useState(getNextPollingDay);
  const [left, setLeft] = useState<TimeLeft>(() => diff(target));

  useEffect(() => {
    const id = setInterval(() => setLeft(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  const dateLabel = target.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold md:text-4xl">Election Timeline</h1>
        <p className="mt-1 text-muted-foreground">A typical Lok Sabha or State Assembly election cycle, with key dates highlighted.</p>
      </header>

      {/* Countdown banner */}
      <Card className="overflow-hidden border-saffron/30 bg-gradient-to-br from-saffron/10 via-background to-leaf/10 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Clock className="h-3.5 w-3.5" /> Next polling day (demo)
            </p>
            <p className="mt-1 text-lg font-semibold">{dateLabel}</p>
          </div>
          <div className="flex gap-2 sm:gap-3" role="timer" aria-live="polite" aria-label="Time remaining until polling day">
            {(["days", "hours", "minutes", "seconds"] as const).map((unit) => (
              <div key={unit} className="min-w-[58px] rounded-xl border border-border bg-background/70 px-3 py-2 text-center shadow-sm">
                <div className="font-display text-2xl font-semibold tabular-nums">{String(left[unit]).padStart(2, "0")}</div>
                <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{unit}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <ol className="relative space-y-4 border-l-2 border-dashed border-border pl-6">
        {PHASES.map((p, i) => {
          const Icon = p.icon;
          return (
            <motion.li
              key={p.title}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="relative"
            >
              <span
                className="absolute -left-[34px] grid h-10 w-10 place-items-center rounded-full text-primary-foreground shadow-glow"
                style={{ background: p.color }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <Card className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold">{p.title}</h3>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {p.when}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground">{p.desc}</p>
              </Card>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
