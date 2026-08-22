import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma";
import { ok, created, ApiError } from "../../lib/http";
import type { Prisma } from "@prisma/client";

type ImageInput = { url: string; alt?: string } | string;

function normalizeImages(images: ImageInput[] | undefined) {
  if (!images) return undefined;
  return images
    .map((img, i) => (typeof img === "string" ? { url: img, position: i } : { url: img.url, alt: img.alt, position: i }))
    .filter((img) => img.url && img.url.trim().length > 0);
}

/**
 * GET /products  (public, ACTIVE only)
 * Supports: q, category (slug), brand (slug), minPrice, maxPrice, featured,
 * sort (newest|price_asc|price_desc|popular), page, limit
 */
export async function list(req: Request, res: Response) {
  const {
    q,
    category,
    brand,
    minPrice,
    maxPrice,
    featured,
    sort = "newest",
    page = "1",
    limit = "12",
  } = req.query as Record<string, string>;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const take = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * take;

  const where: Prisma.ProductWhereInput = { status: "ACTIVE", deletedAt: null };
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { tags: { has: q.toLowerCase() } },
    ];
  }
  if (category) where.category = { slug: category };
  if (brand) where.brand = { slug: brand };
  if (featured === "true") where.isFeatured = true;
  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price.gte = Number(minPrice);
    if (maxPrice) where.price.lte = Number(maxPrice);
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sort === "price_asc"
      ? { price: "asc" }
      : sort === "price_desc"
      ? { price: "desc" }
      : sort === "popular"
      ? { ratingCount: "desc" }
      : { createdAt: "desc" };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take,
      include: {
        images: { orderBy: { position: "asc" }, take: 1 },
        category: { select: { name: true, slug: true } },
        brand: { select: { name: true, slug: true } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return ok(res, {
    items,
    pagination: { page: pageNum, limit: take, total, totalPages: Math.ceil(total / take) },
  });
}

export async function getBySlug(req: Request, res: Response) {
  const product = await prisma.product.findFirst({
    where: { slug: req.params.slug, deletedAt: null },
    include: {
      images: { orderBy: { position: "asc" } },
      variants: true,
      inventory: true,
      category: { select: { name: true, slug: true } },
      brand: { select: { name: true, slug: true } },
      reviews: {
        take: 10,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true } } },
      },
    },
  });
  if (!product) throw ApiError.notFound("Product not found", "PRODUCT_NOT_FOUND");
  return ok(res, product);
}

/* -------------------- Admin -------------------- */

/** GET /products/admin/all — all products (any status, not deleted) for the admin table. */
export async function adminList(req: Request, res: Response) {
  const { q, page = "1", limit = "20", status } = req.query as Record<string, string>;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const take = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * take;

  const where: Prisma.ProductWhereInput = { deletedAt: null };
  if (q) where.name = { contains: q, mode: "insensitive" };
  if (status) where.status = status as Prisma.ProductWhereInput["status"];

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
      include: {
        images: { orderBy: { position: "asc" }, take: 1 },
        category: { select: { name: true, slug: true } },
        brand: { select: { name: true } },
        inventory: { select: { quantity: true } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return ok(res, {
    items,
    pagination: { page: pageNum, limit: take, total, totalPages: Math.ceil(total / take) },
  });
}

/** GET /products/admin/:id — full product by id for the edit form. */
export async function getById(req: Request, res: Response) {
  const product = await prisma.product.findFirst({
    where: { id: req.params.id, deletedAt: null },
    include: {
      images: { orderBy: { position: "asc" } },
      inventory: true,
      category: { select: { id: true, name: true, slug: true } },
      brand: { select: { id: true, name: true } },
    },
  });
  if (!product) throw ApiError.notFound("Product not found", "PRODUCT_NOT_FOUND");
  return ok(res, product);
}

export async function create(req: Request, res: Response) {
  const data = req.body;
  const images = normalizeImages(data.images);

  const product = await prisma.product.create({
    data: {
      name: data.name,
      slug: data.slug,
      sku: data.sku,
      barcode: data.barcode || null,
      description: data.description || null,
      shortDescription: data.shortDescription || null,
      categoryId: data.categoryId,
      brandId: data.brandId || null,
      price: data.price,
      discountPrice: data.discountPrice ?? null,
      taxPercent: data.taxPercent ?? 0,
      unit: data.unit ?? "piece",
      weightGrams: data.weightGrams ?? null,
      status: data.status ?? "ACTIVE",
      isFeatured: data.isFeatured ?? false,
      tags: data.tags ?? [],
      inventory: { create: { quantity: data.stock ?? 0 } },
      ...(images && images.length ? { images: { create: images } } : {}),
    },
    include: { images: { orderBy: { position: "asc" } }, inventory: true },
  });
  return created(res, product);
}

export async function update(req: Request, res: Response) {
  const { id } = req.params;
  const data = req.body;
  const images = normalizeImages(data.images);

  // Only allow known scalar fields to be updated.
  const scalar: Prisma.ProductUpdateInput = {};
  const allowed = [
    "name",
    "slug",
    "sku",
    "barcode",
    "description",
    "shortDescription",
    "price",
    "discountPrice",
    "taxPercent",
    "unit",
    "weightGrams",
    "status",
    "isFeatured",
    "tags",
  ] as const;
  const body = data as Record<string, unknown>;
  for (const key of allowed) {
    if (body[key] !== undefined) (scalar as Record<string, unknown>)[key] = body[key];
  }
  if (data.categoryId !== undefined) scalar.category = { connect: { id: data.categoryId } };
  if (data.brandId !== undefined)
    scalar.brand = data.brandId ? { connect: { id: data.brandId } } : { disconnect: true };

  const product = await prisma.$transaction(async (tx) => {
    await tx.product.update({ where: { id }, data: scalar });

    if (images !== undefined) {
      await tx.productImage.deleteMany({ where: { productId: id } });
      if (images.length) {
        await tx.productImage.createMany({
          data: images.map((img) => ({ ...img, productId: id })),
        });
      }
    }

    if (data.stock !== undefined) {
      await tx.inventory.upsert({
        where: { productId: id },
        update: { quantity: data.stock },
        create: { productId: id, quantity: data.stock },
      });
    }

    return tx.product.findUnique({
      where: { id },
      include: { images: { orderBy: { position: "asc" } }, inventory: true },
    });
  });

  return ok(res, product);
}

export async function remove(req: Request, res: Response) {
  const { id } = req.params;
  await prisma.product.update({
    where: { id },
    data: { deletedAt: new Date(), status: "ARCHIVED" },
  });
  return ok(res, { message: "Product archived" });
}
