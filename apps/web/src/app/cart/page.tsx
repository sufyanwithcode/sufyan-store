"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart-store";
import { api, getToken } from "@/lib/api";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default function CartPage() {
  const { items, subtotal, refresh, updateQty, remove, loading } = useCart();
  const [authed, setAuthed] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [orderNo, setOrderNo] = useState<string | null>(null);

  useEffect(() => {
    const t = getToken();
    setAuthed(!!t);
    if (t) refresh();
  }, [refresh]);

  const deliveryFee = subtotal >= 3000 || subtotal === 0 ? 0 : 149;
  const total = subtotal + deliveryFee;

  async function checkout() {
    setPlacing(true);
    try {
      const order = await api.post<{ orderNumber: string }>("/orders/checkout", { paymentMethod: "COD" });
      setOrderNo(order.orderNumber);
      await refresh();
    } catch (e) { alert((e as Error).message); }
    finally { setPlacing(false); }
  }

  if (!authed)
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-ink-900">Please log in to view your cart</h1>
        <Link href="/login" className="mt-6 inline-block rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white">Login</Link>
      </div>
    );

  if (orderNo)
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-100 text-3xl text-brand-700">✓</div>
        <h1 className="mt-6 text-2xl font-bold text-ink-900">Order placed!</h1>
        <p className="mt-2 text-slate-600">Your order <span className="font-semibold">{orderNo}</span> is confirmed. Payment: Cash on Delivery.</p>
        <Link href="/shop" className="mt-6 inline-block rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white">Continue shopping</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold text-ink-900">Your cart</h1>

      {loading && <p className="mt-8 text-slate-400">Loading…</p>}

      {!loading && items.length === 0 && (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-12 text-center">
          <p className="text-slate-600">Your cart is empty.</p>
          <Link href="/shop" className="mt-6 inline-block rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white">Browse products</Link>
        </div>
      )}

      {items.length > 0 && (
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((it) => (
              <div key={it.id} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.image || "https://placehold.co/120x120?text=Item"} alt={it.name} className="h-24 w-24 rounded-xl object-cover" />
                <div className="flex flex-1 flex-col">
                  <div className="flex justify-between">
                    <Link href={`/product/${it.slug}`} className="font-semibold text-ink-900 hover:text-brand-700">{it.name}</Link>
                    <button onClick={() => remove(it.id)} className="text-sm text-slate-400 hover:text-red-500">Remove</button>
                  </div>
                  {it.variantName && <span className="text-sm text-slate-500">{it.variantName}</span>}
                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex items-center rounded-lg border border-slate-300">
                      <button onClick={() => updateQty(it.id, it.quantity - 1)} className="px-3 py-1">−</button>
                      <span className="w-8 text-center text-sm">{it.quantity}</span>
                      <button onClick={() => updateQty(it.id, it.quantity + 1)} className="px-3 py-1">+</button>
                    </div>
                    <span className="font-semibold text-ink-900">{formatPrice(it.lineTotal)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-ink-900">Order summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd className="font-medium">{formatPrice(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Delivery</dt><dd className="font-medium">{deliveryFee === 0 ? "Free" : formatPrice(deliveryFee)}</dd></div>
              <div className="mt-2 flex justify-between border-t border-slate-200 pt-3 text-base"><dt className="font-bold">Total</dt><dd className="font-bold">{formatPrice(total)}</dd></div>
            </dl>
            <button onClick={checkout} disabled={placing} className="mt-6 w-full rounded-xl bg-brand-600 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60">
              {placing ? "Placing order…" : "Checkout (Cash on Delivery)"}
            </button>
            <p className="mt-3 text-center text-xs text-slate-400">Free delivery on orders over {formatPrice(3000)}</p>
          </div>
        </div>
      )}
    </div>
  );
}
