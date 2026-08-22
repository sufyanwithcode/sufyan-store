"use client";
import AdminGuard from "@/components/AdminGuard";
import ProductForm from "@/components/ProductForm";

export const dynamic = "force-dynamic";

export default function NewProductPage() {
  return (
    <AdminGuard>
      <ProductForm mode="create" />
    </AdminGuard>
  );
}
