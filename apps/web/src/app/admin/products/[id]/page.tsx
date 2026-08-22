"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import AdminGuard from "@/components/AdminGuard";
import ProductForm from "@/components/ProductForm";
import { api } from "@/lib/api";
import type { AdminProductFull } from "@/lib/api";

export const dynamic = "force-dynamic";

function EditLoader() {
  const params = useParams();
  const id = String(params.id);
  const [product, setProduct] = useState<AdminProductFull | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<AdminProductFull>(`/products/admin/${id}`).then(setProduct).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="mx-auto max-w-4xl px-4 py-16 text-slate-600">Could not load product: {error}</div>;
  if (!product) return <div className="mx-auto max-w-4xl px-4 py-16 text-slate-400">Loading…</div>;
  return <ProductForm mode="edit" productId={id} initial={product} />;
}

export default function EditProductPage() {
  return (
    <AdminGuard>
      <EditLoader />
    </AdminGuard>
  );
}
