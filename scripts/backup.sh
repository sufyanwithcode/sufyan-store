#!/usr/bin/env bash
# Backup the PostgreSQL database from the running compose stack.
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-./backups}"
mkdir -p "$BACKUP_DIR"
STAMP=$(date +%Y%m%d_%H%M%S)
FILE="$BACKUP_DIR/sufyan_store_$STAMP.sql.gz"

# Load DB creds from .env if present
[ -f .env ] && set -a && . ./.env && set +a
DB_USER="${POSTGRES_USER:-sufyan}"
DB_NAME="${POSTGRES_DB:-sufyan_store}"

echo "==> Dumping $DB_NAME -> $FILE"
docker compose exec -T postgres pg_dump -U "$DB_USER" "$DB_NAME" | gzip > "$FILE"
echo "==> Backup complete: $FILE"

# Retention: keep the 7 most recent
ls -1t "$BACKUP_DIR"/sufyan_store_*.sql.gz 2>/dev/null | tail -n +8 | xargs -r rm --
