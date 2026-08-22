"use client";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/lib/cart-store";
import { getToken } from "@/lib/api";
import type { ProductListItem } from "@/lib/api";
import { useState } from "react";

export default function ProductCard({ product }: { product: ProductListItem }) {
  const { add } = useCart();
  const [busy, setBusy] = useState(false);
  const hasDiscount = product.discountPrice != null;
  const img = product.images?.[0]?.url || "https://placehold.co/600x600?text=Product";

  async function handleAdd() {
    if (!getToken()) {
      location.href = "/login";
      return;
    }
    setBusy(true);
    try {
      await add(product.id, 1);
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-lg">
      <Link href={`/product/${product.slug}`} className="relative block aspect-square overflow-hidden bg-slate-50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} alt={product.name} className="h-full w-full object-cover transition group-hover:scale-105" />
        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-brand-600 px-2 py-1 text-[11px] font-bold text-white">
            Sale
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        {product.category && (
          <span className="text-[11px] font-medium uppercase tracking-wide text-brand-600">
            {product.category.name}
          </span>
        )}
        <Link href={`/product/${product.slug}`} className="mt-1 line-clamp-2 font-semibold text-ink-900 hover:text-brand-700">
          {product.name}
        </Link>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-bold text-ink-900">
            {formatPrice(hasDiscount ? (product.discountPrice as string) : product.price)}
          </span>
          {hasDiscount && (
            <span className="text-sm text-slate-400 line-through">{formatPrice(product.price)}</span>
          )}
        </div>
        <button
          onClick={handleAdd}
          disabled={busy}
          className="mt-4 rounded-xl bg-brand-600 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
          {busy ? "Adding..." : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
