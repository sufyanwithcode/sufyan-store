import type { Response } from "express";

/** Standard API error carrying an HTTP status + machine code. */
export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static badRequest(msg = "Bad request", details?: unknown) {
    return new ApiError(400, "BAD_REQUEST", msg, details);
  }
  static unauthorized(msg = "Unauthorized") {
    return new ApiError(401, "UNAUTHORIZED", msg);
  }
  static forbidden(msg = "Forbidden") {
    return new ApiError(403, "FORBIDDEN", msg);
  }
  static notFound(msg = "Not found", code = "NOT_FOUND") {
    return new ApiError(404, code, msg);
  }
  static conflict(msg = "Conflict", code = "CONFLICT") {
    return new ApiError(409, code, msg);
  }
}

export function ok<T>(res: Response, data: T, status = 200): Response {
  return res.status(status).json({ success: true, data });
}

export function created<T>(res: Response, data: T): Response {
  return ok(res, data, 201);
}
