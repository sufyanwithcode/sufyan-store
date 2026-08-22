"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import AdminGuard from "@/components/AdminGuard";
import { api } from "@/lib/api";
import type { AdminProductListItem, Paginated } from "@/lib/api";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

function AdminProducts() {
  const [data, setData] = useState<Paginated<AdminProductListItem> | null>(null);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const p = new URLSearchParams({ page: String(page), limit: "20" });
      if (q) p.set("q", q);
      setData(await api.get<Paginated<AdminProductListItem>>(`/products/admin/all?${p.toString()}`));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  async function del(id: string, name: string) {
    if (!confirm(`Archive "${name}"?`)) return;
    try {
      await api.del(`/products/${id}`);
      load();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-ink-900">Products (admin)</h1>
        <Link href="/admin/products/new" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
          + Add product
        </Link>
      </div>

      <div className="mt-5 flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (setPage(1), load())}
          placeholder="Search by name…"
          className="w-72 rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <button onClick={() => { setPage(1); load(); }} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Search</button>
      </div>

      {loading && <p className="mt-8 text-slate-400">Loading…</p>}
      {error && <p className="mt-8 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

      {!loading && data && (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="p-3">Image</th>
                <th className="p-3">Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Price</th>
                <th className="p-3">Stock</th>
                <th className="p-3">Status</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((p) => (
                <tr key={p.id} className="border-t border-slate-100">
                  <td className="p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.images?.[0]?.url || "https://placehold.co/60x60?text=—"} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  </td>
                  <td className="p-3 font-medium text-ink-900">{p.name}<div className="text-xs text-slate-400">{p.sku}</div></td>
                  <td className="p-3 text-slate-600">{p.category?.name ?? "—"}</td>
                  <td className="p-3">{formatPrice(p.discountPrice ?? p.price)}</td>
                  <td className="p-3">{p.inventory?.quantity ?? 0}</td>
                  <td className="p-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${p.status === "ACTIVE" ? "bg-brand-100 text-brand-700" : "bg-slate-100 text-slate-500"}`}>{p.status}</span>
                  </td>
                  <td className="p-3 text-right">
                    <Link href={`/admin/products/${p.id}`} className="text-brand-700 hover:underline">Edit</Link>
                    <button onClick={() => del(p.id, p.name)} className="ml-3 text-red-500 hover:underline">Archive</button>
                  </td>
                </tr>
              ))}
              {data.items.length === 0 && (
                <tr><td colSpan={7} className="p-8 text-center text-slate-400">No products. Click “Add product”.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {data && data.pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm disabled:opacity-40">Prev</button>
          <span className="text-sm text-slate-600">Page {data.pagination.page} / {data.pagination.totalPages}</span>
          <button disabled={page >= data.pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <AdminGuard>
      <AdminProducts />
    </AdminGuard>
  );
}
