import { useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { LogIn, UserPlus, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in – VoteWise" },
      { name: "description", content: "Sign in to save your simulator votes and chat history." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { login, signup, ready, user } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) {
    return (
      <Card className="mx-auto max-w-md p-6 text-center">
        <h1 className="text-2xl font-semibold">You're signed in</h1>
        <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>
        <Link to="/"><Button className="mt-4">Go home</Button></Link>
      </Card>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email || password.length < 6) { setError("Enter a valid email and a password of at least 6 characters."); return; }
    setBusy(true);
    try {
      if (mode === "signin") await login(email, password);
      else await signup(email, password);
      toast.success(mode === "signin" ? "Welcome back!" : "Account created!");
      nav({ to: "/" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Authentication failed");
    } finally { setBusy(false); }
  }

  return (
    <div className="mx-auto max-w-md">
      <Card className="overflow-hidden p-6">
        <h1 className="text-2xl font-semibold">{mode === "signin" ? "Sign in" : "Create account"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Save your simulator votes and chat history.</p>

        {!ready && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 text-destructive" />
            <p>Firebase is not configured. Add <code className="rounded bg-muted px-1">VITE_FIREBASE_*</code> env vars to enable accounts.</p>
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pw">Password</Label>
            <Input id="pw" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={!ready || busy} className="w-full bg-gradient-saffron text-primary-foreground shadow-glow hover:opacity-95">
            {mode === "signin" ? <><LogIn className="mr-1.5 h-4 w-4" /> Sign in</> : <><UserPlus className="mr-1.5 h-4 w-4" /> Create account</>}
          </Button>
        </form>

        <button type="button" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="mt-4 w-full text-center text-sm text-muted-foreground hover:text-foreground">
          {mode === "signin" ? "No account? Create one" : "Already have an account? Sign in"}
        </button>
      </Card>
    </div>
  );
}
