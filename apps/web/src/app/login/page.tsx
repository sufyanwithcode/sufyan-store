"use client";
import { useState } from "react";
import Link from "next/link";
import { api, setToken } from "@/lib/api";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const [email, setEmail] = useState("customer@sufyanstore.example");
  const [password, setPassword] = useState("Customer@12345");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const res = await api.post<{ accessToken: string }>("/auth/login", { email, password });
      setToken(res.accessToken);
      location.href = "/";
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <h1 className="text-3xl font-bold text-ink-900">Welcome back</h1>
      <p className="mt-2 text-slate-500">Log in to your Sufyan Store account.</p>

      <div className="mt-8 space-y-4">
        <div>
          <label className="text-sm font-medium text-slate-700">Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email"
            className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Password</label>
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password"
            onKeyDown={(e) => e.key === "Enter" && submit()}
            className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        <button onClick={submit} disabled={busy}
          className="w-full rounded-xl bg-brand-600 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60">
          {busy ? "Logging in…" : "Log in"}
        </button>
      </div>

      <p className="mt-6 text-center text-sm text-slate-500">
        New here? <Link href="/register" className="font-semibold text-brand-700">Create an account</Link>
      </p>
      <p className="mt-4 rounded-lg bg-slate-50 p-3 text-center text-xs text-slate-400">
        Demo: customer@sufyanstore.example / Customer@12345
      </p>
    </div>
  );
}
