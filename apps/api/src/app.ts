import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { env } from "./config/env";
import { apiRouter } from "./routes";
import { requestId } from "./middleware/requestId";
import { notFoundHandler, errorHandler } from "./middleware/error";
import { metricsMiddleware, metricsHandler } from "./lib/metrics";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );
  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(requestId);
  app.use(metricsMiddleware);
  app.use(morgan(env.isProd ? "combined" : "dev"));

  // Global soft rate limit
  app.use(
    rateLimit({
      windowMs: 60 * 1000,
      max: 300,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  // Static: uploaded product images
  app.use(
    "/uploads",
    express.static(env.uploadDir, {
      maxAge: "7d",
      setHeaders: (res) => res.setHeader("Cross-Origin-Resource-Policy", "cross-origin"),
    })
  );

  // Prometheus metrics endpoint
  app.get("/metrics", metricsHandler);

  // Versioned API
  app.use("/api/v1", apiRouter);

  // Root
  app.get("/", (_req, res) => {
    res.json({ success: true, message: `${env.store.name} API is running`, api: "/api/v1" });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
