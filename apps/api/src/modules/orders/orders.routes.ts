import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../lib/asyncHandler";
import { validate } from "../../middleware/validate";
import { authenticate, authorize } from "../../middleware/auth";
import * as ctrl from "./orders.controller";

const checkoutSchema = z.object({
  addressId: z.string().optional(),
  deliverySlot: z.string().optional(),
  paymentMethod: z.enum(["COD", "CARD", "ONLINE", "WALLET"]).optional(),
  couponCode: z.string().optional(),
});

const statusSchema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "PACKED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
    "RETURNED",
    "REFUNDED",
  ]),
  note: z.string().optional(),
});

export const ordersRouter = Router();
ordersRouter.use(authenticate);

ordersRouter.post("/checkout", validate(checkoutSchema), asyncHandler(ctrl.checkout));
ordersRouter.get("/mine", asyncHandler(ctrl.listMine));
ordersRouter.get("/all", authorize("ADMIN", "STORE_MANAGER", "SUPPORT_AGENT"), asyncHandler(ctrl.listAll));
ordersRouter.get("/:id", asyncHandler(ctrl.getOne));
ordersRouter.patch(
  "/:id/status",
  authorize("ADMIN", "STORE_MANAGER", "DELIVERY_AGENT"),
  validate(statusSchema),
  asyncHandler(ctrl.updateStatus)
);
