"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api, uploadFile } from "@/lib/api";
import type { AdminProductFull } from "@/lib/api";

interface Category { id: string; name: string; slug: string; }
interface Brand { id: string; name: string; }
interface ImageItem { url: string; alt?: string; }

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

const STATUSES = ["ACTIVE", "DRAFT", "OUT_OF_STOCK", "ARCHIVED"];

export default function ProductForm({
  mode,
  productId,
  initial,
}: {
  mode: "create" | "edit";
  productId?: string;
  initial?: AdminProductFull;
}) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [images, setImages] = useState<ImageItem[]>(initial?.images ?? []);
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: initial?.name ?? "",
    slug: initial?.slug ?? "",
    sku: initial?.sku ?? "",
    categoryId: initial?.categoryId ?? "",
    brandId: initial?.brandId ?? "",
    price: initial?.price ? String(initial.price) : "",
    discountPrice: initial?.discountPrice ? String(initial.discountPrice) : "",
    unit: initial?.unit ?? "piece",
    stock: initial?.inventory?.quantity != null ? String(initial.inventory.quantity) : "0",
    shortDescription: initial?.shortDescription ?? "",
    description: initial?.description ?? "",
    status: initial?.status ?? "ACTIVE",
    isFeatured: initial?.isFeatured ?? false,
    tags: initial?.tags?.join(", ") ?? "",
  });

  useEffect(() => {
    api.get<Category[]>("/categories").then((c) => setCategories(c)).catch(() => {});
    api.get<Brand[]>("/brands").then((b) => setBrands(b)).catch(() => {});
  }, []);

  function upd<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => {
      const next = { ...f, [k]: v };
      // auto-fill slug & sku from name while empty
      if (k === "name" && (!f.slug || f.slug === slugify(f.name))) next.slug = slugify(String(v));
      if (k === "name" && !f.sku) next.sku = slugify(String(v)).toUpperCase().replace(/-/g, "").slice(0, 12);
      return next;
    });
  }

  async function onFiles(files: FileList | null) {
    if (!files || !files.length) return;
    setUploading(true);
    setError(null);
    try {
      for (const file of Array.from(files)) {
        const { url } = await uploadFile(file);
        setImages((prev) => [...prev, { url }]);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function addUrl() {
    const u = urlInput.trim();
    if (!u) return;
    setImages((prev) => [...prev, { url: u }]);
    setUrlInput("");
  }
  function removeImage(i: number) {
    setImages((prev) => prev.filter((_, idx) => idx !== i));
  }
  function move(i: number, dir: -1 | 1) {
    setImages((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  async function submit() {
    setError(null);
    if (!form.name || !form.slug || !form.sku || !form.categoryId || !form.price) {
      setError("Name, slug, SKU, category and price are required.");
      return;
    }
    setSaving(true);
    const payload: Record<string, unknown> = {
      name: form.name,
      slug: form.slug,
      sku: form.sku,
      categoryId: form.categoryId,
      brandId: form.brandId || null,
      price: Number(form.price),
      discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
      unit: form.unit || "piece",
      stock: Number(form.stock || 0),
      shortDescription: form.shortDescription || undefined,
      description: form.description || undefined,
      status: form.status,
      isFeatured: form.isFeatured,
      tags: form.tags ? form.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
      images: images.map((im) => ({ url: im.url, alt: im.alt })),
    };
    try {
      if (mode === "create") await api.post("/products", payload);
      else await api.patch(`/products/${productId}`, payload);
      router.push("/admin");
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setSaving(false);
    }
  }

  const inputCls =
    "mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-ink-900">
        {mode === "create" ? "Add product" : "Edit product"}
      </h1>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

      {/* Images */}
      <section className="mt-6 rounded-2xl border border-slate-200 p-5">
        <h2 className="font-semibold text-ink-900">Images</h2>
        <p className="text-xs text-slate-500">Upload real product photos (JPG/PNG/WebP, up to 5MB each) or paste an image URL.</p>

        <div className="mt-3 flex flex-wrap gap-3">
          {images.map((im, i) => (
            <div key={i} className="relative h-24 w-24 overflow-hidden rounded-xl border border-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={im.url} alt="" className="h-full w-full object-cover" />
              {i === 0 && (
                <span className="absolute left-1 top-1 rounded bg-brand-600 px-1 text-[9px] font-bold text-white">MAIN</span>
              )}
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/50 text-white">
                <button type="button" onClick={() => move(i, -1)} className="px-1 text-xs">◀</button>
                <button type="button" onClick={() => removeImage(i)} className="px-1 text-xs">✕</button>
                <button type="button" onClick={() => move(i, 1)} className="px-1 text-xs">▶</button>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
            className="grid h-24 w-24 place-items-center rounded-xl border-2 border-dashed border-slate-300 text-sm text-slate-500 hover:border-brand-400 hover:text-brand-600 disabled:opacity-60"
          >
            {uploading ? "Uploading…" : "+ Upload"}
          </button>
          <input ref={fileInput} type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
        </div>

        <div className="mt-3 flex gap-2">
          <input value={urlInput} onChange={(e) => setUrlInput(e.target.value)} placeholder="https://image-url.jpg" className={inputCls} />
          <button type="button" onClick={addUrl} className="mt-1 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">Add URL</button>
        </div>
      </section>

      {/* Basic */}
      <section className="mt-5 grid gap-4 rounded-2xl border border-slate-200 p-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="text-sm font-medium text-slate-700">Name *</label>
          <input value={form.name} onChange={(e) => upd("name", e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Slug *</label>
          <input value={form.slug} onChange={(e) => upd("slug", e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">SKU *</label>
          <input value={form.sku} onChange={(e) => upd("sku", e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Category *</label>
          <select value={form.categoryId} onChange={(e) => upd("categoryId", e.target.value)} className={inputCls}>
            <option value="">Select category…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Brand</label>
          <select value={form.brandId} onChange={(e) => upd("brandId", e.target.value)} className={inputCls}>
            <option value="">None</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
      </section>

      {/* Pricing & stock */}
      <section className="mt-5 grid gap-4 rounded-2xl border border-slate-200 p-5 sm:grid-cols-3">
        <div>
          <label className="text-sm font-medium text-slate-700">Price (PKR) *</label>
          <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => upd("price", e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Discount price</label>
          <input type="number" min="0" step="0.01" value={form.discountPrice} onChange={(e) => upd("discountPrice", e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Stock</label>
          <input type="number" min="0" step="1" value={form.stock} onChange={(e) => upd("stock", e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Unit</label>
          <input value={form.unit} onChange={(e) => upd("unit", e.target.value)} placeholder="piece / kg / litre" className={inputCls} />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Status</label>
          <select value={form.status} onChange={(e) => upd("status", e.target.value)} className={inputCls}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => upd("isFeatured", e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
            Featured
          </label>
        </div>
      </section>

      {/* Descriptions */}
      <section className="mt-5 grid gap-4 rounded-2xl border border-slate-200 p-5">
        <div>
          <label className="text-sm font-medium text-slate-700">Short description</label>
          <input value={form.shortDescription} onChange={(e) => upd("shortDescription", e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Description</label>
          <textarea value={form.description} onChange={(e) => upd("description", e.target.value)} rows={4} className={inputCls} />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Tags (comma separated)</label>
          <input value={form.tags} onChange={(e) => upd("tags", e.target.value)} placeholder="organic, fresh, imported" className={inputCls} />
        </div>
      </section>

      <div className="mt-6 flex gap-3">
        <button onClick={submit} disabled={saving} className="rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
          {saving ? "Saving…" : mode === "create" ? "Create product" : "Save changes"}
        </button>
        <button onClick={() => router.push("/admin")} className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50">
          Cancel
        </button>
      </div>
    </div>
  );
}
