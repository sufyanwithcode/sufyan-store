# Database

- Engine: **PostgreSQL 16**; ORM/toolkit: **Prisma**.
- Schema: `apps/api/prisma/schema.prisma` (28 models). ER diagram: `database/er-diagram.md`.

## Common commands (from `apps/api`)
```bash
npx prisma generate       # generate client (needs internet on first run)
npx prisma db push        # sync schema to DB (used by container bootstrap)
npx prisma migrate dev    # create a versioned migration (development)
npx prisma migrate deploy # apply migrations (production/CI)
npm run prisma:seed       # load demo data
npx prisma studio         # GUI browser
```

## Conventions
- `cuid()` primary keys; `createdAt`/`updatedAt` timestamps.
- Money as `Decimal(12,2)`; enums for role/status/payment.
- Soft delete via `deletedAt` on `User` and `Product`.
- Indexes on foreign keys and common filters (status, featured, category).

## Migrations note
The compose bootstrap uses `prisma db push` for simplicity. For production, generate versioned
migrations (`prisma migrate dev`) and apply them with `prisma migrate deploy` in CI/CD.
