import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../lib/asyncHandler";
import { validate } from "../../middleware/validate";
import { authenticate, authorize } from "../../middleware/auth";
import * as ctrl from "./brands.controller";

const createSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  logoUrl: z.string().url().optional(),
});

export const brandsRouter = Router();
brandsRouter.get("/", asyncHandler(ctrl.list));
brandsRouter.post(
  "/",
  authenticate,
  authorize("ADMIN", "STORE_MANAGER"),
  validate(createSchema),
  asyncHandler(ctrl.create)
);
