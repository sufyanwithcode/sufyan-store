import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../lib/asyncHandler";
import { validate } from "../../middleware/validate";
import { authenticate, authorize } from "../../middleware/auth";
import * as ctrl from "./products.controller";

const imageSchema = z.union([
  z.string().min(1),
  z.object({ url: z.string().min(1), alt: z.string().optional() }),
]);

const createSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  sku: z.string().min(1),
  barcode: z.string().optional(),
  description: z.string().optional(),
  shortDescription: z.string().optional(),
  categoryId: z.string().min(1),
  brandId: z.string().optional().nullable(),
  price: z.number().positive(),
  discountPrice: z.number().positive().optional().nullable(),
  taxPercent: z.number().min(0).max(100).optional(),
  unit: z.string().optional(),
  weightGrams: z.number().int().positive().optional().nullable(),
  status: z.enum(["ACTIVE", "DRAFT", "ARCHIVED", "OUT_OF_STOCK"]).optional(),
  isFeatured: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
  stock: z.number().int().nonnegative().optional(),
  images: z.array(imageSchema).optional(),
});

// All fields optional on update.
const updateSchema = createSchema.partial();

export const productsRouter = Router();

const adminOnly = [authenticate, authorize("ADMIN", "STORE_MANAGER", "INVENTORY_MANAGER")] as const;

// Admin listing/detail (multi-segment paths -> no clash with public "/:slug")
productsRouter.get("/admin/all", ...adminOnly, asyncHandler(ctrl.adminList));
productsRouter.get("/admin/:id", ...adminOnly, asyncHandler(ctrl.getById));

// Public
productsRouter.get("/", asyncHandler(ctrl.list));
productsRouter.get("/:slug", asyncHandler(ctrl.getBySlug));

// Admin mutations
productsRouter.post("/", ...adminOnly, validate(createSchema), asyncHandler(ctrl.create));
productsRouter.patch("/:id", ...adminOnly, validate(updateSchema), asyncHandler(ctrl.update));
productsRouter.delete("/:id", authenticate, authorize("ADMIN"), asyncHandler(ctrl.remove));
