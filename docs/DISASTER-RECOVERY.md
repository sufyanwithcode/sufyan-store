# Disaster Recovery

## Backups
- `scripts/backup.sh` — gzipped `pg_dump`, keeps the 7 most recent (schedule via cron).
- Store copies off-host (object storage) for real DR.

Example cron (daily 02:00):
```
0 2 * * * cd /opt/sufyan-store && BACKUP_DIR=/var/backups/sufyan ./scripts/backup.sh >> /var/log/sufyan-backup.log 2>&1
```

## Restore
```bash
scripts/restore.sh backups/sufyan_store_YYYYMMDD_HHMMSS.sql.gz
```

## RPO/RTO targets (suggested)
- **RPO:** ≤ 24h (daily backups) — tighten with WAL archiving / managed Postgres PITR.
- **RTO:** ≤ 1h — rebuild stack from images + restore latest backup.

## Runbook
1. Provision host/cluster (Terraform/Ansible or managed).
2. `docker compose up -d` / `helm upgrade --install`.
3. Restore latest DB backup.
4. Verify `/api/v1/health/ready` and a test checkout.
