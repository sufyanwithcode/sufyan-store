import multer from "multer";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import type { Request, Response, NextFunction, RequestHandler } from "express";
import { env } from "../config/env";
import { ApiError } from "./http";

// Ensure the upload directory exists at startup.
fs.mkdirSync(env.uploadDir, { recursive: true });

const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.uploadDir),
  filename: (_req, file, cb) => {
    const rawExt = path.extname(file.originalname || "").toLowerCase();
    const ext = /^\.[a-z0-9]{1,5}$/.test(rawExt) ? rawExt : "";
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`);
  },
});

export const uploader = multer({
  storage,
  limits: { fileSize: env.maxUploadMb * 1024 * 1024, files: 8 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME.includes(file.mimetype)) cb(null, true);
    else cb(new Error(`Unsupported file type. Allowed: ${ALLOWED_MIME.join(", ")}`));
  },
});

/** Wrap a multer middleware so its errors become clean 400 ApiErrors. */
export function handleUpload(mw: RequestHandler): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    mw(req, res, (err: unknown) => {
      if (!err) return next();
      const msg = err instanceof Error ? err.message : "Upload failed";
      next(ApiError.badRequest(msg));
    });
  };
}

/** Build an absolute URL to a stored upload (adapts to host/proxy). */
export function fileUrl(req: Request, filename: string): string {
  return `${req.protocol}://${req.get("host")}/uploads/${filename}`;
}
