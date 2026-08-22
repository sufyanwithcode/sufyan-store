import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../lib/asyncHandler";
import { validate } from "../../middleware/validate";
import { authenticate, authorize } from "../../middleware/auth";
import * as ctrl from "./users.controller";

const profileSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().min(7).max(20).optional(),
});

const addressSchema = z.object({
  label: z.string().optional(),
  line1: z.string().min(3),
  line2: z.string().optional(),
  city: z.string().min(2),
  area: z.string().optional(),
  postalCode: z.string().optional(),
  phone: z.string().min(7),
  isDefault: z.boolean().optional(),
});

export const usersRouter = Router();
usersRouter.use(authenticate);

usersRouter.get("/", authorize("ADMIN", "STORE_MANAGER"), asyncHandler(ctrl.list));
usersRouter.patch("/me", validate(profileSchema), asyncHandler(ctrl.updateProfile));
usersRouter.get("/me/addresses", asyncHandler(ctrl.listAddresses));
usersRouter.post("/me/addresses", validate(addressSchema), asyncHandler(ctrl.addAddress));
usersRouter.delete("/me/addresses/:id", asyncHandler(ctrl.deleteAddress));
