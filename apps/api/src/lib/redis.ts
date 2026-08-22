import Redis from "ioredis";
import { env } from "../config/env";

// Redis is optional: if REDIS_URL is not set, the app still runs (cache no-ops).
let client: Redis | null = null;

if (env.redisUrl) {
  client = new Redis(env.redisUrl, {
    lazyConnect: true,
    maxRetriesPerRequest: 2,
  });
  client.on("error", (err) => console.warn("[redis] error:", err.message));
  client.connect().catch((e) => console.warn("[redis] connect failed:", e.message));
}

export const redis = client;

export async function cacheGet<T>(key: string): Promise<T | null> {
  if (!redis) return null;
  try {
    const raw = await redis.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: unknown, ttlSeconds = 60): Promise<void> {
  if (!redis) return;
  try {
    await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch {
    /* ignore cache errors */
  }
}
