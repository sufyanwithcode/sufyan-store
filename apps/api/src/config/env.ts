import dotenv from "dotenv";
import path from "path";
dotenv.config();

function required(name: string, fallback?: string): string {
  const v = process.env[name] ?? fallback;
  if (v === undefined) {
    // Non-fatal in dev; warn loudly.
    console.warn(`[env] Missing env var: ${name}`);
    return "";
  }
  return v;
}

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  port: Number(process.env.API_PORT || 4000),
  corsOrigin: (process.env.CORS_ORIGIN || "http://localhost:3000").split(","),
  databaseUrl: required("DATABASE_URL"),
  redisUrl: process.env.REDIS_URL || "",
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || "dev_access_secret_change_me",
    refreshSecret: process.env.JWT_REFRESH_SECRET || "dev_refresh_secret_change_me",
    accessExpires: process.env.JWT_ACCESS_EXPIRES || "15m",
    refreshExpires: process.env.JWT_REFRESH_EXPIRES || "7d",
  },
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS || 10),
  uploadDir: process.env.UPLOAD_DIR || path.resolve(process.cwd(), "uploads"),
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB || 5),
  store: {
    name: process.env.STORE_NAME || "Sufyan Store",
    supportPhone: process.env.STORE_SUPPORT_PHONE || "03178939754",
    supportEmail: process.env.STORE_SUPPORT_EMAIL || "support@sufyanstore.example",
  },
};
