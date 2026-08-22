"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { ProductListItem, Paginated } from "@/lib/api";
import ProductCard from "./ProductCard";

export default function FeaturedProducts({
  title = "Featured products",
  query = "?featured=true&limit=8",
}: {
  title?: string;
  query?: string;
}) {
  const [items, setItems] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api
      .get<Paginated<ProductListItem>>(`/products${query}`)
      .then((data) => active && setItems(data.items))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [query]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="mb-8 flex items-end justify-between">
        <h2 className="text-2xl font-bold text-ink-900 md:text-3xl">{title}</h2>
      </div>

      {loading && (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
          Could not load products: {error}. Is the API running on{" "}
          <code>{process.env.NEXT_PUBLIC_API_URL}</code>?
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
          {items.length === 0 && <p className="text-slate-500">No products yet. Seed the database.</p>}
        </div>
      )}
    </section>
  );
}
