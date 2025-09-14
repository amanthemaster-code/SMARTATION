import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function Index() {
  const { user, loading, signInEmail, signUpEmail, signInGoogle, isConfigured } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  useEffect(() => {
    if (!loading && user) navigate("/dashboard");
  }, [user, loading, navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (mode === "signin") await signInEmail(email, password);
      else await signUpEmail(email, password);
      toast.success("Welcome");
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err?.message || "Authentication failed");
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2 gap-8 items-center">
      <div className="order-2 lg:order-1 space-y-6">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-br from-cyan-400 to-emerald-500 bg-clip-text text-transparent">Control your home, anywhere</h1>
        <p className="text-muted-foreground max-w-prose">Smart, smooth, and secure automation. Sign in to manage your devices with real-time control.</p>
        <div className="rounded-xl border border-slate-800/60 bg-slate-900/60 p-6 shadow-xl">
          {!isConfigured && (
            <div className="mb-3 text-amber-400 text-sm">Firebase is not configured. Set environment variables to enable auth.</div>
          )}
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <Button type="submit" className="w-full bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400">{mode === "signin" ? "Sign in" : "Create account"}</Button>
          </form>
          <div className="my-4 flex items-center gap-3 text-sm text-muted-foreground">
            <div className="h-px flex-1 bg-slate-800" /> or <div className="h-px flex-1 bg-slate-800" />
          </div>
          <Button variant="secondary" className="w-full" onClick={() => signInGoogle().catch((e) => toast.error(e?.message || "Google sign-in failed"))}>
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
              <path fill="#EA4335" d="M12 10.2v3.6h5.1c-.2 1.2-1.5 3.5-5.1 3.5-3.1 0-5.6-2.6-5.6-5.7s2.5-5.7 5.6-5.7c1.8 0 3 .7 3.7 1.3l2.5-2.4C16.8 3.1 14.6 2 12 2 6.9 2 2.7 6.1 2.7 11.2S6.9 20.4 12 20.4c6.6 0 9.3-4.6 9.3-7 0-.5 0-.8-.1-1.2H12z"/>
            </svg>
            Continue with Google
          </Button>
          <div className="mt-3 text-center text-sm">
            {mode === "signin" ? (
              <button className="text-primary hover:underline" onClick={() => setMode("signup")}>Create an account</button>
            ) : (
              <button className="text-primary hover:underline" onClick={() => setMode("signin")}>Have an account? Sign in</button>
            )}
          </div>
        </div>
      </div>
      <div className="order-1 lg:order-2">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-800/60 bg-gradient-to-br from-slate-900 to-slate-950 p-8">
          <div className="absolute inset-0 pointer-events-none [mask-image:radial-gradient(60%_60%_at_50%_50%,black,transparent)]">
            <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-cyan-500/20 blur-3xl" />
            <div className="absolute right-0 bottom-0 h-48 w-48 rounded-full bg-emerald-500/20 blur-3xl" />
          </div>
          <div className="grid h-full place-items-center">
            <div className="flex items-center gap-3">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-emerald-500 shadow-2xl" />
              <div>
                <p className="text-sm text-muted-foreground">Welcome to</p>
                <h2 className="text-3xl font-bold">Lumina Home</h2>
                <p className="text-muted-foreground">Realtime automation dashboard</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
