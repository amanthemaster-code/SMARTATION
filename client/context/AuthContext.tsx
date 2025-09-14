import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  signInWithPopup,
  User,
} from "firebase/auth";
import { getFirebase, googleProvider } from "@/lib/firebase";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  error: string | null;
  isConfigured: boolean;
  signInEmail: (email: string, password: string) => Promise<void>;
  signUpEmail: (email: string, password: string) => Promise<void>;
  signInGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { auth, isConfigured } = getFirebase();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsub();
  }, [auth]);

  const api = useMemo<AuthContextValue>(() => {
    return {
      user,
      loading,
      error,
      isConfigured,
      async signInEmail(email, password) {
        if (!isConfigured || !auth) throw new Error("Firebase not configured");
        setError(null);
        await signInWithEmailAndPassword(auth, email, password);
      },
      async signUpEmail(email, password) {
        if (!isConfigured || !auth) throw new Error("Firebase not configured");
        setError(null);
        await createUserWithEmailAndPassword(auth, email, password);
      },
      async signInGoogle() {
        if (!isConfigured || !auth) throw new Error("Firebase not configured");
        setError(null);
        await signInWithPopup(auth, googleProvider);
      },
      async signOut() {
        if (!isConfigured || !auth) return;
        await fbSignOut(auth);
      },
    };
  }, [user, loading, error, isConfigured, auth]);

  return <AuthContext.Provider value={api}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
