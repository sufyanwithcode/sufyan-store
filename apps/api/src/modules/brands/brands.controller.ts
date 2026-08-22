import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma";
import { ok, created } from "../../lib/http";

export async function list(_req: Request, res: Response) {
  const brands = await prisma.brand.findMany({ orderBy: { name: "asc" } });
  return ok(res, brands);
}

export async function create(req: Request, res: Response) {
  const { name, slug, logoUrl } = req.body;
  const brand = await prisma.brand.create({ data: { name, slug, logoUrl: logoUrl || null } });
  return created(res, brand);
}
