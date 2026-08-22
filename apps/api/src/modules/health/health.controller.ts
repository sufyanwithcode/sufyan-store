import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma";
import { redis } from "../../lib/redis";

export function live(_req: Request, res: Response) {
  res.status(200).json({ status: "ok", uptime: process.uptime() });
}

export async function ready(_req: Request, res: Response) {
  const checks: Record<string, string> = {};
  let healthy = true;

  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.database = "up";
  } catch {
    checks.database = "down";
    healthy = false;
  }

  if (redis) {
    try {
      await redis.ping();
      checks.redis = "up";
    } catch {
      checks.redis = "down"; // redis is optional; do not fail readiness
    }
  } else {
    checks.redis = "disabled";
  }

  res.status(healthy ? 200 : 503).json({ status: healthy ? "ready" : "degraded", checks });
}

export function health(_req: Request, res: Response) {
  res.status(200).json({
    status: "ok",
    service: "sufyan-store-api",
    version: "0.1.0",
    time: new Date().toISOString(),
  });
}
