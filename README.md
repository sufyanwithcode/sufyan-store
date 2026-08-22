<div align="center">

# 🛒 Sufyan Store

### A production-grade, full-stack supermarket e-commerce platform

Modern **Next.js + 3D** storefront · **Express + Prisma + PostgreSQL** API · **Docker / Kubernetes / Helm** · **CI/CD** · **Prometheus + Grafana** observability

[![Node](https://img.shields.io/badge/Node-20-3C873A)](#)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6)](#)
[![Next.js](https://img.shields.io/badge/Next.js-14-000000)](#)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748)](#)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED)](#)
[![Kubernetes](https://img.shields.io/badge/Kubernetes-manifests-326CE5)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

**Built by [@sufyanwithcode](https://github.com/sufyanwithcode)** · Support: **03178939754** (+92 317 8939754)

</div>

---

## ✨ Overview

Sufyan Store is an original, portfolio-level engineering project that demonstrates a complete e-commerce
ecosystem: a responsive web storefront with an interactive **WebGL/Three.js 3D hero**, a clean modular
REST API, a normalized PostgreSQL schema, containerization, Kubernetes deployment, CI/CD pipelines and
full observability.

> **Status:** This repository is a **strong, runnable foundation (Phases 1–3 + parts of 7–11 & 14).**
> The core (web + API + database + Docker + monitoring) is real and works end-to-end. Peripheral pieces
> (mobile app, Terraform, Ansible, Zabbix, full test suites) are included as **honest, minimal starters**
> clearly marked in [`docs/ROADMAP.md`](docs/ROADMAP.md). Nothing is faked with `TODO` dumps.

---

## 🚀 Features

**Storefront (web)**
- 3D animated hero (Three.js) with reduced-motion + WebGL fallback
- Home, Shop (search / filter / sort / pagination), Product details, Cart, Checkout (COD)
- Login / Register (JWT), Contact, About, Delivery & FAQ
- Responsive, accessible, SEO metadata, skeleton/loading/empty/error states

**API (backend)**
- Auth (register / login / refresh / logout / me) with access + refresh JWTs and RBAC
- Products, Categories, Cart, Orders (checkout with coupon + delivery fee + transaction), Users, Addresses
- Health endpoints (`/health`, `/live`, `/ready`) + Prometheus `/metrics`
- Consistent error envelope, request IDs, rate limiting, Helmet, CORS, Zod validation

**Data**
- Normalized PostgreSQL schema via Prisma (28 models: users, products, variants, inventory, orders, payments, coupons, reviews, notifications, delivery, audit logs…)
- Seed script with realistic demo catalog, admin + customer accounts, a coupon and reviews

**DevOps**
- Multi-stage Dockerfiles (non-root, healthchecks) + full `docker-compose` stack
- Nginx reverse proxy · Kubernetes manifests · Helm chart · GitHub Actions / Jenkins / GitLab CI
- Prometheus scraping + Grafana dashboard (provisioned) · Zabbix notes

---

## 🧱 Tech stack

| Layer | Technology |
|------|------------|
| Web | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Three.js, Zustand |
| API | Node.js 20, Express, TypeScript, Prisma, JWT, Zod, prom-client |
| Data | PostgreSQL 16, Redis 7 (optional cache) |
| Infra | Docker, Docker Compose, Nginx, Kubernetes, Helm |
| CI/CD | GitHub Actions, Jenkins, GitLab CI |
| Observability | Prometheus, Grafana, Zabbix (notes) |
| Mobile | React Native + Expo (starter) |

---

## 📦 Project structure

```
sufyan-store/
├── apps/
│   ├── api/            # Express + Prisma backend (REST, JWT, RBAC, metrics)
│   ├── web/            # Next.js storefront (Tailwind + Three.js 3D hero)
│   └── mobile/         # React Native + Expo starter
├── packages/
│   └── types/          # Shared TypeScript types
├── nginx/              # Reverse proxy config
├── kubernetes/         # K8s manifests (namespace, deploy, svc, ingress, hpa, secrets example)
├── helm/sufyan-store/  # Helm chart
├── terraform/          # IaC starter (cloud-agnostic example)
├── ansible/            # Provisioning starter (docker, nginx roles)
├── jenkins/            # Jenkinsfile
├── monitoring/         # Prometheus config + Grafana dashboards + Zabbix notes
├── database/           # ER diagram (Mermaid)
├── scripts/            # setup / backup / restore
├── docs/               # Architecture, deployment, DevOps, DB, API, testing… + preview
├── preview/            # Standalone static design preview (open index.html in a browser)
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## ⚡ Quick start (Docker — recommended)

```bash
# 1. Clone
git clone https://github.com/sufyanwithcode/sufyan-store.git
cd sufyan-store

# 2. Configure env
cp .env.example .env         # edit secrets/passwords for anything beyond local dev

# 3. Build & run the whole stack
docker compose up -d --build

# 4. Seed demo data (products, categories, admin + customer)
docker compose exec api npm run prisma:seed
```

Then open:

| Service | URL |
|--------|-----|
| Web storefront | http://localhost:3000 |
| API | http://localhost:4000/api/v1 |
| API via Nginx | http://localhost:8080 |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3001 (admin / value from `.env`) |

**Demo accounts**
- Admin: `admin@sufyanstore.example` / `Admin@12345`
- Customer: `customer@sufyanstore.example` / `Customer@12345`

> Tip: set `SEED_ON_START=true` in `.env` to auto-seed on first API boot.

---

## 🛠️ Local development (without Docker)

```bash
# Requires Node 20 + a local PostgreSQL (set DATABASE_URL in .env)
npm install                       # installs all workspaces

# API
cd apps/api
npx prisma generate               # generates the Prisma client (needs internet)
npx prisma db push                # create tables
npm run prisma:seed               # demo data
npm run dev                       # http://localhost:4000

# Web (new terminal)
cd apps/web
npm run dev                       # http://localhost:3000
```

---

## 👀 Design preview (no setup)

Open **[`preview/index.html`](preview/index.html)** directly in your browser to see the storefront
look & feel (hero, categories, product grid, footer) as a single self-contained file.

---

## 🛡️ Admin — add your own products & real images

Log in with an admin account and open **`/admin`** (an **Admin** link appears in the navbar).
From there you can create/edit/archive products, set **prices & stock**, and add **real product
images** — either by **uploading photo files** (stored on the server, served at `/uploads/...`) or by
pasting image URLs. Full guide: [`docs/ADMIN.md`](docs/ADMIN.md).

Demo admin: `admin@sufyanstore.example` / `Admin@12345` (change for production).

## 🔌 API summary

Base URL: `/api/v1`

| Area | Endpoints |
|------|-----------|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me` |
| Products | `GET /products` (q, category, brand, price, featured, sort, page), `GET /products/:slug`, `POST/PATCH/DELETE` (admin) |
| Categories | `GET /categories`, `GET /categories/:slug`, `POST` (admin) |
| Brands | `GET /brands`, `POST /brands` (admin) |
| Uploads | `POST /uploads` (admin, image file → `{ url }`), `POST /uploads/multiple` |
| Admin products | `GET /products/admin/all`, `GET /products/admin/:id` |
| Cart | `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:id`, `DELETE /cart/items/:id` |
| Orders | `POST /orders/checkout`, `GET /orders/mine`, `GET /orders/:id`, `GET /orders/all` (admin), `PATCH /orders/:id/status` |
| Users | `PATCH /users/me`, `GET/POST/DELETE /users/me/addresses`, `GET /users` (admin) |
| Health | `GET /health`, `GET /health/live`, `GET /health/ready` |

Full details in [`docs/API.md`](docs/API.md).

---

## 📈 Observability

The API exposes Prometheus metrics at `/metrics` (request rate, duration histogram, default Node metrics).
Prometheus scrapes the API; Grafana is auto-provisioned with a datasource and the
**"Sufyan Store — API Overview"** dashboard. See [`docs/MONITORING.md`](docs/MONITORING.md).

---

## 🗺️ Roadmap

See [`docs/ROADMAP.md`](docs/ROADMAP.md) for the phased plan and exactly what is production-ready vs. a starter.

---

## 🤝 Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md). Security policy in [`SECURITY.md`](SECURITY.md).

## 📜 License

[MIT](LICENSE) © 2026 Sufyan (sufyanwithcode)

## 📞 Contact

**Sufyan Store** support: **03178939754** · **+92 317 8939754** · support@sufyanstore.example
GitHub: [@sufyanwithcode](https://github.com/sufyanwithcode)
