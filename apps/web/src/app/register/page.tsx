"use client";
import { useState } from "react";
import Link from "next/link";
import { api, setToken } from "@/lib/api";

export const dynamic = "force-dynamic";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function upd(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const res = await api.post<{ accessToken: string }>("/auth/register", {
        name: form.name,
        email: form.email,
        phone: form.phone || undefined,
        password: form.password,
      });
      setToken(res.accessToken);
      location.href = "/";
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <h1 className="text-3xl font-bold text-ink-900">Create your account</h1>
      <p className="mt-2 text-slate-500">Join Sufyan Store for fast grocery delivery.</p>

      <div className="mt-8 space-y-4">
        <div>
          <label className="text-sm font-medium text-slate-700">Full name</label>
          <input value={form.name} onChange={(e) => upd("name", e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Email</label>
          <input value={form.email} onChange={(e) => upd("email", e.target.value)} type="email"
            className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Phone (optional)</label>
          <input value={form.phone} onChange={(e) => upd("phone", e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Password</label>
          <input value={form.password} onChange={(e) => upd("password", e.target.value)} type="password"
            onKeyDown={(e) => e.key === "Enter" && submit()}
            className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
          <p className="mt-1 text-xs text-slate-400">At least 8 characters.</p>
        </div>
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        <button onClick={submit} disabled={busy}
          className="w-full rounded-xl bg-brand-600 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60">
          {busy ? "Creating…" : "Create account"}
        </button>
      </div>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account? <Link href="/login" className="font-semibold text-brand-700">Log in</Link>
      </p>
    </div>
  );
}
