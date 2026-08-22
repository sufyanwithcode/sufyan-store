import { createApp } from "./app";
import { env } from "./config/env";
import { connectDb, disconnectDb } from "./lib/prisma";

async function bootstrap() {
  const app = createApp();

  try {
    await connectDb();
    console.log("[db] connected");
  } catch (e) {
    console.error("[db] connection failed:", (e as Error).message);
  }

  const server = app.listen(env.port, () => {
    console.log(`[api] ${env.store.name} listening on http://localhost:${env.port}`);
    console.log(`[api] health: http://localhost:${env.port}/api/v1/health`);
    console.log(`[api] metrics: http://localhost:${env.port}/metrics`);
  });

  const shutdown = async (signal: string) => {
    console.log(`[api] ${signal} received, shutting down...`);
    server.close(async () => {
      await disconnectDb();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));
}

bootstrap().catch((e) => {
  console.error("[api] fatal:", e);
  process.exit(1);
});
