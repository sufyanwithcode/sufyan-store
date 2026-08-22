#!/usr/bin/env bash
# Sufyan Store - one-shot local setup
set -euo pipefail

echo "==> Checking prerequisites"
command -v docker >/dev/null || { echo "Docker is required"; exit 1; }
docker compose version >/dev/null || { echo "Docker Compose v2 is required"; exit 1; }

if [ ! -f .env ]; then
  echo "==> Creating .env from .env.example"
  cp .env.example .env
  echo "    Edit .env to set strong secrets before production use."
fi

echo "==> Building and starting the stack"
docker compose up -d --build

echo "==> Waiting for API to become healthy..."
sleep 8

echo "==> Seeding demo data"
docker compose exec -T api npm run prisma:seed || echo "Seed step skipped (run manually later)."

echo ""
echo "Done! Web: http://localhost:3000  API: http://localhost:4000/api/v1  Nginx: http://localhost:8080"
