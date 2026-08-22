"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, getToken } from "@/lib/api";
import { useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";

interface Variant { id: string; name: string; priceOverride: string | null; stock: number; }
interface Review { id: string; rating: number; title: string | null; comment: string | null; user: { name: string }; }
interface ProductFull {
  id: string; name: string; slug: string; description: string | null; unit: string;
  price: string; discountPrice: string | null;
  images: { url: string; alt?: string }[];
  variants: Variant[];
  category?: { name: string; slug: string };
  brand?: { name: string } | null;
  reviews: Review[];
  ratingAvg: number; ratingCount: number;
}

export default function ProductDetail({ slug }: { slug: string }) {
  const { add } = useCart();
  const [product, setProduct] = useState<ProductFull | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    api.get<ProductFull>(`/products/${slug}`).then(setProduct).catch((e) => setError(e.message));
  }, [slug]);

  if (error) return <div className="mx-auto max-w-6xl px-4 py-20 text-slate-600">Product not found. <Link href="/shop" className="text-brand-700 underline">Back to shop</Link></div>;
  if (!product) return <div className="mx-auto max-w-6xl px-4 py-20 animate-pulse text-slate-400">Loading…</div>;

  const hasDiscount = product.discountPrice != null;
  const price = hasDiscount ? product.discountPrice! : product.price;

  async function handleAdd() {
    if (!getToken()) { location.href = "/login"; return; }
    setBusy(true);
    try {
      await add(product!.id, qty);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (e) { alert((e as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/shop" className="hover:text-brand-700">Shop</Link>
        {product.category && <> / <Link href={`/shop?category=${product.category.slug}`} className="hover:text-brand-700">{product.category.name}</Link></>}
        {" / "}<span className="text-slate-700">{product.name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={product.images[activeImg]?.url || "https://placehold.co/700x700?text=Product"} alt={product.name} className="h-full w-full object-cover" />
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.images.map((im, i) => (
                <button key={i} onClick={() => setActiveImg(i)} className={`h-16 w-16 overflow-hidden rounded-lg border ${i === activeImg ? "border-brand-500" : "border-slate-200"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={im.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          {product.brand && <span className="text-sm font-medium text-brand-600">{product.brand.name}</span>}
          <h1 className="mt-1 text-3xl font-bold text-ink-900">{product.name}</h1>
          <div className="mt-2 text-sm text-slate-500">
            {product.ratingCount > 0 ? `★ ${product.ratingAvg.toFixed(1)} (${product.ratingCount} reviews)` : "No reviews yet"}
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-ink-900">{formatPrice(price)}</span>
            {hasDiscount && <span className="text-lg text-slate-400 line-through">{formatPrice(product.price)}</span>}
            <span className="text-sm text-slate-500">/ {product.unit}</span>
          </div>

          {product.variants.length > 0 && (
            <div className="mt-5">
              <p className="text-sm font-medium text-slate-700">Available sizes</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <span key={v.id} className="rounded-lg border border-slate-300 px-3 py-1 text-sm text-slate-700">
                    {v.name}{v.priceOverride ? ` — ${formatPrice(v.priceOverride)}` : ""}
                  </span>
                ))}
              </div>
            </div>
          )}

          <p className="mt-6 leading-relaxed text-slate-600">{product.description}</p>

          <div className="mt-8 flex items-center gap-4">
            <div className="flex items-center rounded-xl border border-slate-300">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-4 py-2 text-lg">−</button>
              <span className="w-10 text-center">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} className="px-4 py-2 text-lg">+</button>
            </div>
            <button onClick={handleAdd} disabled={busy} className="flex-1 rounded-xl bg-brand-600 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60">
              {added ? "✓ Added to cart" : busy ? "Adding…" : "Add to cart"}
            </button>
          </div>
        </div>
      </div>

      {product.reviews.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-bold text-ink-900">Customer reviews</h2>
          <div className="mt-4 space-y-4">
            {product.reviews.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-ink-900">{r.user.name}</span>
                  <span className="text-amber-500">{"★".repeat(r.rating)}</span>
                </div>
                {r.title && <p className="mt-1 font-medium text-slate-700">{r.title}</p>}
                {r.comment && <p className="mt-1 text-sm text-slate-600">{r.comment}</p>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
