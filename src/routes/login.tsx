import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandMark } from "@/components/brand-mark";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — AfriMin" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("analyst@afrimin.demo");
  const [password, setPassword] = useState("demo");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!email) return;
    login(email);
    navigate({ to: "/dashboard" });
  };

  return <AuthShell mode="signin" onSubmit={submit} email={email} setEmail={setEmail} password={password} setPassword={setPassword} />;
}

export function AuthShell({
  mode,
  onSubmit,
  email,
  setEmail,
  password,
  setPassword,
}: {
  mode: "signin" | "signup";
  onSubmit: (e: FormEvent) => void;
  email: string;
  setEmail: (s: string) => void;
  password: string;
  setPassword: (s: string) => void;
}) {
  const isSignup = mode === "signup";
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left panel */}
      <div className="relative hidden flex-col justify-between border-r border-border bg-card p-10 lg:flex">
        <BrandMark />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(600px 400px at 30% 80%, color-mix(in oklch, var(--primary) 25%, transparent), transparent), radial-gradient(500px 350px at 80% 10%, color-mix(in oklch, var(--accent) 22%, transparent), transparent)",
          }}
        />
        <div className="relative max-w-md">
          <h2 className="font-display text-3xl font-semibold leading-tight">
            "Three minutes from question to position. AfriMin reshaped how our desk covers the continent."
          </h2>
          <div className="mt-5 text-sm text-muted-foreground">
            Head of Commodities · West African brokerage
          </div>
        </div>
        <div className="relative flex items-center gap-6 text-[11px] uppercase tracking-widest text-muted-foreground">
          <span>Copperbelt</span>
          <span className="h-px w-6 bg-border" />
          <span>Witwatersrand</span>
          <span className="h-px w-6 bg-border" />
          <span>Sahel gold</span>
        </div>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden">
            <BrandMark />
            <div className="mt-6" />
          </div>
          <h1 className="font-display text-2xl font-semibold">
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {isSignup
              ? "Free Explorer tier. No card required."
              : "Sign in to your AfriMin workspace."}
          </p>

          <div className="mt-3 rounded-md border border-accent/40 bg-accent/10 px-3 py-2 text-xs text-accent">
            Demo mode — any email & password will sign you in.
          </div>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete={isSignup ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isSignup ? "Create account" : "Sign in"}
            </Button>
          </form>

          <div className="mt-6 text-sm text-muted-foreground">
            {isSignup ? (
              <>
                Already have an account?{" "}
                <Link to="/login" className="text-foreground hover:text-accent">
                  Sign in
                </Link>
              </>
            ) : (
              <>
                New to AfriMin?{" "}
                <Link to="/signup" className="text-foreground hover:text-accent">
                  Create account
                </Link>
              </>
            )}
          </div>
          <div className="mt-4 text-xs">
            <Link to="/" className="text-muted-foreground hover:text-foreground">
              ← Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
