import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../lib/asyncHandler";
import { validate } from "../../middleware/validate";
import { authenticate } from "../../middleware/auth";
import * as ctrl from "./cart.controller";

const addSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional(),
  quantity: z.number().int().positive().max(999).optional(),
});
const updateSchema = z.object({ quantity: z.number().int().max(999) });

export const cartRouter = Router();
cartRouter.use(authenticate);

cartRouter.get("/", asyncHandler(ctrl.getCart));
cartRouter.post("/items", validate(addSchema), asyncHandler(ctrl.addItem));
cartRouter.patch("/items/:id", validate(updateSchema), asyncHandler(ctrl.updateItem));
cartRouter.delete("/items/:id", asyncHandler(ctrl.removeItem));
cartRouter.delete("/", asyncHandler(ctrl.clearCart));
