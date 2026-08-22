import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../lib/asyncHandler";
import { validate } from "../../middleware/validate";
import { authenticate, authorize } from "../../middleware/auth";
import * as ctrl from "./categories.controller";

const createSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().optional(),
  parentId: z.string().optional(),
});

export const categoriesRouter = Router();

categoriesRouter.get("/", asyncHandler(ctrl.list));
categoriesRouter.get("/:slug", asyncHandler(ctrl.getBySlug));
categoriesRouter.post(
  "/",
  authenticate,
  authorize("ADMIN", "STORE_MANAGER"),
  validate(createSchema),
  asyncHandler(ctrl.create)
);
