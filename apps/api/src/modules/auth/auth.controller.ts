import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { prisma } from "../../lib/prisma";
import { ok, created, ApiError } from "../../lib/http";
import { env } from "../../config/env";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../../lib/jwt";
import type { RegisterInput, LoginInput } from "./auth.schema";

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function issueTokens(user: { id: string; email: string; role: any }) {
  const payload = { sub: user.id, email: user.email, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await prisma.refreshToken.create({
    data: { userId: user.id, tokenHash: hashToken(refreshToken), expiresAt },
  });
  return { accessToken, refreshToken };
}

export async function register(req: Request, res: Response) {
  const body = req.body as RegisterInput;
  const existing = await prisma.user.findUnique({ where: { email: body.email } });
  if (existing) throw ApiError.conflict("Email already registered", "EMAIL_TAKEN");

  const passwordHash = await bcrypt.hash(body.password, env.bcryptRounds);
  const user = await prisma.user.create({
    data: {
      name: body.name,
      email: body.email,
      phone: body.phone,
      passwordHash,
      cart: { create: {} },
      wishlist: { create: {} },
    },
    select: { id: true, name: true, email: true, role: true },
  });

  const tokens = await issueTokens(user);
  return created(res, { user, ...tokens });
}

export async function login(req: Request, res: Response) {
  const body = req.body as LoginInput;
  const user = await prisma.user.findUnique({ where: { email: body.email } });
  if (!user || !user.isActive) throw ApiError.unauthorized("Invalid credentials");

  const valid = await bcrypt.compare(body.password, user.passwordHash);
  if (!valid) throw ApiError.unauthorized("Invalid credentials");

  const tokens = await issueTokens(user);
  return ok(res, {
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    ...tokens,
  });
}

export async function refresh(req: Request, res: Response) {
  const { refreshToken } = req.body as { refreshToken: string };
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw ApiError.unauthorized("Invalid refresh token");
  }
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(refreshToken) },
  });
  if (!stored || stored.revoked || stored.expiresAt < new Date()) {
    throw ApiError.unauthorized("Refresh token expired or revoked");
  }
  const access = signAccessToken({ sub: payload.sub, email: payload.email, role: payload.role });
  return ok(res, { accessToken: access });
}

export async function logout(req: Request, res: Response) {
  const { refreshToken } = req.body as { refreshToken?: string };
  if (refreshToken) {
    await prisma.refreshToken.updateMany({
      where: { tokenHash: hashToken(refreshToken) },
      data: { revoked: true },
    });
  }
  return ok(res, { message: "Logged out" });
}

export async function me(req: Request, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.sub },
    select: { id: true, name: true, email: true, phone: true, role: true, isVerified: true, createdAt: true },
  });
  if (!user) throw ApiError.notFound("User not found");
  return ok(res, user);
}
