import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase";

interface AuthCtx {
  user: User | null;
  loading: boolean;
  ready: boolean; // firebase configured
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) { setLoading(false); return; }
    const unsub = onAuthStateChanged(auth, (u) => { setUser(u); setLoading(false); });
    return () => unsub();
  }, []);

  const requireAuth = () => {
    if (!isFirebaseConfigured || !auth) throw new Error("Firebase is not configured. Add VITE_FIREBASE_* env vars.");
    return auth;
  };

  const value: AuthCtx = {
    user,
    loading,
    ready: isFirebaseConfigured,
    login: async (email, password) => { await signInWithEmailAndPassword(requireAuth(), email, password); },
    signup: async (email, password) => { await createUserWithEmailAndPassword(requireAuth(), email, password); },
    logout: async () => { await signOut(requireAuth()); },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used within AuthProvider");
  return v;
}
