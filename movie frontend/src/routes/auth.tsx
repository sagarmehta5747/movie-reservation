import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { useAuth } from "@/lib/auth/context";
import { SiteHeader } from "@/components/site-header";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api/client";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>) => ({
    redirect: typeof s.redirect === "string" ? s.redirect : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign In — CineReserve" },
      { name: "description", content: "Sign in or register to book movie tickets on CineReserve." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const auth = useAuth();
  const navigate = useNavigate();
  const { redirect } = useSearch({ from: "/auth" });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "login") {
        await auth.login(email, password);
      } else {
        if (name.trim().length === 0) throw new Error("Name required");
        if (password.length < 6) throw new Error("Password must be at least 6 chars");
        await auth.register(name.trim(), email, password);
      }
      toast.success(mode === "login" ? "Welcome back!" : "Account created");
      navigate({ to: redirect ?? "/" });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Failed";
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <SiteHeader />
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-md">
          <h1 className="mb-1 font-display text-2xl font-extrabold text-slate-900">
            {mode === "login" ? "Welcome Back" : "Join CineReserve"}
          </h1>
          <p className="mb-6 text-sm text-slate-500">
            {mode === "login" ? "Sign in to book your tickets" : "Create an account to get started"}
          </p>

          <div className="mb-6 flex rounded-lg border border-slate-200 bg-slate-100 p-1">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`flex-1 rounded-md py-2 font-display text-xs font-bold uppercase tracking-wider transition ${
                  mode === m ? "bg-[#F84464] text-white shadow-sm" : "text-slate-500"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <Label htmlFor="name" className="text-slate-700 font-semibold text-xs">Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} className="border-slate-200 focus-visible:ring-[#F84464]" />
              </div>
            )}
            <div>
              <Label htmlFor="email" className="text-slate-700 font-semibold text-xs">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="border-slate-200 focus-visible:ring-[#F84464]" />
            </div>
            <div>
              <Label htmlFor="password" className="text-slate-700 font-semibold text-xs">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} maxLength={100} className="border-slate-200 focus-visible:ring-[#F84464]" />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded bg-[#F84464] py-3 font-display text-sm font-bold uppercase tracking-wider text-white shadow transition hover:bg-[#F84464]/90 disabled:opacity-50 hover:scale-[1.01]"
            >
              {busy ? "..." : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs">
            <Link to="/" className="text-slate-500 hover:text-[#F84464] hover:underline">&larr; Back to browse</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
