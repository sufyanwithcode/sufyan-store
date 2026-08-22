# Roadmap & honest scope

This repository is a **strong, runnable foundation**, not a finished 13-specialist product.
Below is exactly what's real vs. a starter, mapped to the project phases.

## ✅ Implemented & working
- **Phase 1** Architecture + monorepo structure
- **Phase 2** Database (Prisma schema, seed) + backend API (auth/RBAC, products, categories, cart, orders, users, health, metrics)
- **Phase 3** Web frontend (home, shop w/ search+filter+sort+pagination, product, cart, checkout COD, login/register, contact/about/faq)
- **Phase 5 (partial)** Admin panel: product management UI (`/admin`) — create/edit/archive products, set prices/stock, and upload **real product images** (file upload or URL); brands endpoint
- **Phase 4** 3D hero (Three.js, WebGL + reduced-motion fallbacks)
- **Phase 7** Docker (multi-stage images, compose stack, healthchecks) + Nginx
- **Phase 8** CI/CD (GitHub Actions; Jenkins + GitLab CI mirrors)
- **Phase 9** Kubernetes manifests + Helm chart
- **Phase 11** Prometheus + Grafana (provisioned dashboard)
- **Phase 14** Documentation set

## 🟡 Starter / minimal (extend for production)
- **Phase 5** Admin dashboard — **product management UI is implemented** (add/edit/archive, prices, image upload). Orders & users admin still use API endpoints only; dedicated UI for those is the next build.
- **Phase 6** Mobile — Expo app renders featured products; auth/cart/checkout/push are planned.
- **Phase 10** Terraform + Ansible — working minimal examples (VPC+instance; docker+nginx roles); extend to managed K8s/DB.
- **Phase 11** Zabbix — setup notes + templates guidance (not a running instance).
- **Phase 12** Testing — plan + commands; suites to be written. Security fundamentals are in place (bcrypt, JWT, RBAC, Helmet, validation, rate limit).

## ⏭️ Suggested next steps
1. Add the admin UI (Next.js `apps/admin` or an `/admin` area) consuming existing endpoints.
2. Write Jest/Supertest (API) + Playwright (web) suites and wire into CI.
3. Add OpenAPI/Swagger for the API.
4. Payment gateway adapter (Stripe/local PSP) behind the existing `PAYMENT_*` env placeholders.
5. Redis-backed BullMQ queues for emails/notifications.
6. Wishlist + reviews write endpoints (models already exist).
