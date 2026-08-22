#!/bin/sh
set -e

echo "[entrypoint] Syncing database schema (prisma db push)..."
npx prisma db push --skip-generate

if [ "$SEED_ON_START" = "true" ]; then
  echo "[entrypoint] Seeding demo data..."
  npm run prisma:seed || echo "[entrypoint] Seed skipped/failed (non-fatal)."
fi

echo "[entrypoint] Starting Sufyan Store API..."
exec node dist/index.js
