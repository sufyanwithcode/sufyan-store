import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma";
import { ok, created, ApiError } from "../../lib/http";
import { cacheGet, cacheSet } from "../../lib/redis";

export async function list(_req: Request, res: Response) {
  const cached = await cacheGet("categories:all");
  if (cached) return ok(res, cached);
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  await cacheSet("categories:all", categories, 120);
  return ok(res, categories);
}

export async function getBySlug(req: Request, res: Response) {
  const category = await prisma.category.findUnique({
    where: { slug: req.params.slug },
    include: { children: true },
  });
  if (!category) throw ApiError.notFound("Category not found", "CATEGORY_NOT_FOUND");
  return ok(res, category);
}

export async function create(req: Request, res: Response) {
  const { name, slug, description, parentId } = req.body;
  const category = await prisma.category.create({
    data: { name, slug, description, parentId: parentId || null },
  });
  return created(res, category);
}
