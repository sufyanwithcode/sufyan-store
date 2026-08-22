import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma";
import { ok, created, ApiError } from "../../lib/http";

/** Admin: list users. */
export async function list(_req: Request, res: Response) {
  const users = await prisma.user.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    take: 200,
    select: { id: true, name: true, email: true, phone: true, role: true, isActive: true, createdAt: true },
  });
  return ok(res, users);
}

export async function updateProfile(req: Request, res: Response) {
  const { name, phone } = req.body as { name?: string; phone?: string };
  const user = await prisma.user.update({
    where: { id: req.user!.sub },
    data: { name, phone },
    select: { id: true, name: true, email: true, phone: true, role: true },
  });
  return ok(res, user);
}

// ----- Addresses -----
export async function listAddresses(req: Request, res: Response) {
  const addresses = await prisma.address.findMany({
    where: { userId: req.user!.sub },
    orderBy: { isDefault: "desc" },
  });
  return ok(res, addresses);
}

export async function addAddress(req: Request, res: Response) {
  const data = req.body;
  if (data.isDefault) {
    await prisma.address.updateMany({ where: { userId: req.user!.sub }, data: { isDefault: false } });
  }
  const address = await prisma.address.create({
    data: { ...data, userId: req.user!.sub },
  });
  return created(res, address);
}

export async function deleteAddress(req: Request, res: Response) {
  const { id } = req.params;
  const addr = await prisma.address.findFirst({ where: { id, userId: req.user!.sub } });
  if (!addr) throw ApiError.notFound("Address not found", "ADDRESS_NOT_FOUND");
  await prisma.address.delete({ where: { id } });
  return ok(res, { message: "Address deleted" });
}
