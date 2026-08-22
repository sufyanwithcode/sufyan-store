import type { Request, Response, NextFunction } from "express";
import { ApiError } from "../lib/http";
import { env } from "../config/env";

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.path}`, "ROUTE_NOT_FOUND"));
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  let status = 500;
  let code = "INTERNAL_ERROR";
  let message = "Something went wrong";
  let details: unknown;

  if (err instanceof ApiError) {
    status = err.status;
    code = err.code;
    message = err.message;
    details = err.details;
  } else if (err && typeof err === "object" && "code" in err) {
    // Prisma known errors
    const p = err as { code?: string; meta?: unknown };
    if (p.code === "P2002") {
      status = 409;
      code = "DUPLICATE";
      message = "A record with these unique fields already exists";
      details = p.meta;
    } else if (p.code === "P2025") {
      status = 404;
      code = "NOT_FOUND";
      message = "Record not found";
    }
  }

  if (status >= 500) {
    console.error(`[error] ${req.method} ${req.path}`, err);
  }

  res.status(status).json({
    success: false,
    message,
    errorCode: code,
    requestId: req.requestId,
    ...(details ? { details } : {}),
    ...(!env.isProd && err instanceof Error ? { stack: err.stack } : {}),
  });
}
