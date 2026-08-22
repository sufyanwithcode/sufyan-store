import type { Request, Response } from "express";
import { ok, ApiError } from "../../lib/http";
import { fileUrl } from "../../lib/upload";

export async function uploadOne(req: Request, res: Response) {
  if (!req.file) throw ApiError.badRequest("No file uploaded (form field must be 'file')");
  return ok(res, { url: fileUrl(req, req.file.filename), filename: req.file.filename });
}

export async function uploadMany(req: Request, res: Response) {
  const files = (req.files as Express.Multer.File[]) || [];
  if (!files.length) throw ApiError.badRequest("No files uploaded (form field must be 'files')");
  return ok(
    res,
    files.map((f) => ({ url: fileUrl(req, f.filename), filename: f.filename }))
  );
}
