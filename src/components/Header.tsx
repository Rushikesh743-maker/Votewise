import { Link, useRouterState } from "@tanstack/react-router";
import { Moon, Sun, Vote, LogIn, LogOut } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/simulator", label: "Simulator" },
  { to: "/eligibility", label: "Eligibility" },
  { to: "/timeline", label: "Timeline" },
  { to: "/booths", label: "Booths" },
  { to: "/chat", label: "Ask AI" },
] as const;

const AUTH_NAV = [{ to: "/dashboard", label: "Dashboard" }] as const;

export function Header() {
  const { theme, toggle } = useTheme();
  const { user, logout, ready } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-saffron text-primary-foreground shadow-glow">
            <Vote className="h-5 w-5" />
          </span>
          VoteWise
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground",
                path === n.to && "bg-muted text-foreground",
              )}
            >
              {n.label}
            </Link>
          ))}
          {ready && user && AUTH_NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground",
                path === n.to && "bg-muted text-foreground",
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          {ready && user ? (
            <Button variant="outline" size="sm" onClick={() => logout()}>
              <LogOut className="mr-1.5 h-4 w-4" /> Sign out
            </Button>
          ) : (
            <Link to="/login">
              <Button size="sm" className="bg-gradient-saffron text-primary-foreground shadow-glow hover:opacity-95">
                <LogIn className="mr-1.5 h-4 w-4" /> Sign in
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="flex gap-1 overflow-x-auto px-3 pb-2 md:hidden">
        {NAV.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            className={cn(
              "shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-muted",
              path === n.to && "bg-muted text-foreground",
            )}
          >
            {n.label}
          </Link>
        ))}
        {ready && user && AUTH_NAV.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            className={cn(
              "shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-muted",
              path === n.to && "bg-muted text-foreground",
            )}
          >
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
