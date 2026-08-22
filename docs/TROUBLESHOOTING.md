# Troubleshooting

**`prisma generate` fails to download engine**
Needs internet access to `binaries.prisma.sh`. On a normal machine it works; in restricted networks,
allowlist that host (or use `PRISMA_ENGINES_MIRROR`). Until the client is generated you'll see TS errors
like *"'@prisma/client' has no exported member 'Role'"* — they disappear after a successful generate.

**Web can't reach API (products don't load)**
Check `NEXT_PUBLIC_API_URL`. In compose it's baked at build time (`--build-arg`). Rebuild web after changing it.

**API unhealthy in compose**
Ensure Postgres is healthy first (`docker compose ps`). The API entrypoint runs `prisma db push` on boot;
check logs: `docker compose logs api`.

**CORS errors**
Set `CORS_ORIGIN` to your web origin (comma-separated for multiple).

**Ports already in use**
Defaults: web 3000, api 4000, nginx 8080, postgres 5432, redis 6379, prometheus 9090, grafana 3001.
Change the left side of the `ports:` mappings in `docker-compose.yml`.

**Reset everything (wipes DB)**
```bash
docker compose down -v && docker compose up -d --build
```
