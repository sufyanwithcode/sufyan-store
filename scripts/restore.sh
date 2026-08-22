#!/usr/bin/env bash
# Restore a gzipped SQL backup into the running PostgreSQL container.
set -euo pipefail

FILE="${1:-}"
[ -z "$FILE" ] && { echo "Usage: scripts/restore.sh <backup.sql.gz>"; exit 1; }
[ -f "$FILE" ] || { echo "File not found: $FILE"; exit 1; }

[ -f .env ] && set -a && . ./.env && set +a
DB_USER="${POSTGRES_USER:-sufyan}"
DB_NAME="${POSTGRES_DB:-sufyan_store}"

echo "==> Restoring $FILE into $DB_NAME (this overwrites current data)"
read -r -p "Continue? [y/N] " ans
[ "$ans" = "y" ] || exit 0

gunzip -c "$FILE" | docker compose exec -T postgres psql -U "$DB_USER" -d "$DB_NAME"
echo "==> Restore complete."
