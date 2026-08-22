"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, getToken } from "@/lib/api";
import type { MeUser } from "@/lib/api";

const ADMIN_ROLES = ["ADMIN", "STORE_MANAGER", "INVENTORY_MANAGER"];

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<"loading" | "ok" | "denied">("loading");

  useEffect(() => {
    if (!getToken()) {
      setState("denied");
      return;
    }
    api
      .get<MeUser>("/auth/me")
      .then((u) => setState(ADMIN_ROLES.includes(u.role) ? "ok" : "denied"))
      .catch(() => setState("denied"));
  }, []);

  if (state === "loading")
    return <div className="mx-auto max-w-6xl px-4 py-24 text-center text-slate-400">Checking access…</div>;

  if (state === "denied")
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-ink-900">Admin access required</h1>
        <p className="mt-2 text-slate-600">
          Log in with an admin account to manage products.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/login" className="rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white">Login</Link>
          <Link href="/" className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700">Home</Link>
        </div>
        <p className="mt-6 rounded-lg bg-slate-50 p-3 text-xs text-slate-400">
          Demo admin: admin@sufyanstore.example / Admin@12345
        </p>
      </div>
    );

  return <>{children}</>;
}
