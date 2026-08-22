"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { ProductListItem, Paginated } from "@/lib/api";
import ProductCard from "./ProductCard";

interface Filters {
  q?: string;
  category?: string;
  brand?: string;
  featured?: string;
  sort?: string;
  page?: string;
}

const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Popularity" },
];

export default function ShopClient({ initial }: { initial: Filters }) {
  const router = useRouter();
  const [q, setQ] = useState(initial.q ?? "");
  const [sort, setSort] = useState(initial.sort ?? "newest");
  const [page, setPage] = useState(Number(initial.page ?? 1));
  const [data, setData] = useState<Paginated<ProductListItem> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (initial.category) p.set("category", initial.category);
    if (initial.brand) p.set("brand", initial.brand);
    if (initial.featured) p.set("featured", initial.featured);
    p.set("sort", sort);
    p.set("page", String(page));
    p.set("limit", "12");
    return p.toString();
  }, [q, sort, page, initial.category, initial.brand, initial.featured]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .get<Paginated<ProductListItem>>(`/products?${queryString}`)
      .then((d) => active && setData(d))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [queryString]);

  const title = initial.category
    ? initial.category.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    : initial.featured
    ? "Deals"
    : "All products";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold capitalize text-ink-900">{title}</h1>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && setPage(1)}
            placeholder="Search products..."
            className="w-full rounded-xl border border-slate-300 px-4 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 sm:w-72"
          />
          <button
            onClick={() => setPage(1)}
            className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Search
          </button>
        </div>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-300 px-4 py-2 text-sm focus:border-brand-500 focus:outline-none"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      )}

      {error && (
        <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
          {error}. Make sure the API is running.
        </div>
      )}

      {!loading && !error && data && (
        <>
          <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
            {data.items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          {data.items.length === 0 && (
            <p className="mt-8 text-slate-500">No products found. Try a different search.</p>
          )}

          {data.pagination.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm disabled:opacity-40"
              >
                Prev
              </button>
              <span className="text-sm text-slate-600">
                Page {data.pagination.page} of {data.pagination.totalPages}
              </span>
              <button
                disabled={page >= data.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
