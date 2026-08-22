"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart-store";
import { getToken, clearToken, api } from "@/lib/api";
import type { MeUser } from "@/lib/api";

const ADMIN_ROLES = ["ADMIN", "STORE_MANAGER", "INVENTORY_MANAGER"];

export default function Navbar() {
  const { items, refresh } = useCart();
  const [authed, setAuthed] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const token = !!getToken();
    setAuthed(token);
    refresh();
    if (token) {
      api
        .get<MeUser>("/auth/me")
        .then((u) => setIsAdmin(ADMIN_ROLES.includes(u.role)))
        .catch(() => setIsAdmin(false));
    }
  }, [refresh]);

  const count = items.reduce((a, i) => a + i.quantity, 0);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 font-bold text-white">S</span>
          <span className="text-lg font-bold text-ink-900">
            Sufyan<span className="text-brand-600">Store</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          <Link href="/shop" className="hover:text-brand-700">Shop</Link>
          <Link href="/shop?featured=true" className="hover:text-brand-700">Deals</Link>
          <Link href="/shop?sort=newest" className="hover:text-brand-700">New</Link>
          {isAdmin && (
            <Link href="/admin" className="font-semibold text-brand-700 hover:text-brand-800">Admin</Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/cart" className="relative rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
            Cart
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
          {authed ? (
            <button
              onClick={() => {
                clearToken();
                setAuthed(false);
                location.href = "/";
              }}
              className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Logout
            </button>
          ) : (
            <Link href="/login" className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700">
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
