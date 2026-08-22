# Architecture

## System overview
```mermaid
flowchart TD
    U[User Browser / Mobile] --> N[Nginx / Ingress]
    N --> W[Next.js Web]
    N --> A[Express API /api/v1]
    W -->|fetch| A
    A --> DB[(PostgreSQL)]
    A --> R[(Redis cache - optional)]
    A --> M[/metrics/]
    M --> P[Prometheus]
    P --> G[Grafana]
    H[Hosts] --> Z[Zabbix]
```

## Backend (clean modular)
```
apps/api/src/
├── config/        # env loading
├── lib/           # prisma, redis, jwt, metrics, http helpers
├── middleware/    # auth (JWT+RBAC), validate (zod), error, requestId
├── modules/       # auth, users, products, categories, cart, orders, health
├── routes/        # /api/v1 aggregation
├── app.ts         # express app (helmet, cors, rate-limit, metrics)
└── index.ts       # bootstrap + graceful shutdown
```
Each module = `*.controller.ts` + `*.routes.ts` (+ optional `*.schema.ts`). Handlers are wrapped by
`asyncHandler`, errors flow to a single error middleware producing the standard envelope.

## Frontend
Next.js App Router. Server components render layout + static sections; client components handle
interactivity (cart, forms, product fetch) and the Three.js hero (dynamically imported, `ssr: false`).
State via Zustand (cart). API access through a typed `fetch` wrapper in `src/lib/api.ts`.

## Data flow: checkout
`Cart items → POST /orders/checkout → transaction { create order+items+payment+tracking, clear cart, notify } → order confirmation`.
