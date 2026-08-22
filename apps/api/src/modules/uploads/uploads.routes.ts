import { Router } from "express";
import { asyncHandler } from "../../lib/asyncHandler";
import { authenticate, authorize } from "../../middleware/auth";
import { uploader, handleUpload } from "../../lib/upload";
import * as ctrl from "./uploads.controller";

export const uploadsRouter = Router();

const adminOnly = [authenticate, authorize("ADMIN", "STORE_MANAGER", "INVENTORY_MANAGER")] as const;

// Single image -> { url, filename }
uploadsRouter.post("/", ...adminOnly, handleUpload(uploader.single("file")), asyncHandler(ctrl.uploadOne));

// Multiple images (up to 8) -> [{ url, filename }, ...]
uploadsRouter.post(
  "/multiple",
  ...adminOnly,
  handleUpload(uploader.array("files", 8)),
  asyncHandler(ctrl.uploadMany)
);
