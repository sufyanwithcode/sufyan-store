import { Router } from "express";
import { asyncHandler } from "../../lib/asyncHandler";
import * as ctrl from "./health.controller";

export const healthRouter = Router();
healthRouter.get("/", ctrl.health);
healthRouter.get("/live", ctrl.live);
healthRouter.get("/ready", asyncHandler(ctrl.ready));
