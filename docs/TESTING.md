# Testing (plan + starter)

> The current repo focuses on a runnable foundation. This is the intended testing setup and how to add it.

## Backend (Jest + Supertest)
```bash
cd apps/api
npm i -D jest ts-jest @types/jest supertest @types/supertest
```
- Unit: pricing/coupon logic, JWT helpers, validators.
- Integration: spin a test Postgres (or Testcontainers), hit routes with Supertest (register → login → add to cart → checkout).

## Frontend (Vitest + Testing Library)
- Component tests for `ProductCard`, cart interactions, form validation.

## E2E (Playwright)
```bash
npm i -D @playwright/test && npx playwright install
```
Flows to cover: register, login, search, product details, add to cart, checkout, admin product management.

## Mobile (React Native Testing Library)
Smoke tests for screens and API wiring.

CI already runs typecheck + build for both apps; add the above jobs as suites are written.
