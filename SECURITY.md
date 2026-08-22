# Security Policy

## Reporting a vulnerability
Please **do not** open a public issue for security problems.
Email **support@sufyanstore.example** (or call 03178939754) with details and steps to reproduce.
We aim to acknowledge within 72 hours.

## Practices used in this project
- Passwords hashed with bcrypt; never stored in plaintext.
- JWT access + refresh tokens; refresh tokens stored hashed and revocable.
- Role-based access control (RBAC) on protected routes.
- Input validation with Zod; Helmet security headers; configurable CORS; rate limiting.
- Secrets provided via environment variables and `.env` (never committed). `.env.example` documents keys.
- No raw card data is stored (payment gateway integration via adapters only).

## Hardening checklist for production
- [ ] Replace all default secrets/passwords in `.env`.
- [ ] Serve behind HTTPS (TLS termination at Nginx / Ingress / load balancer).
- [ ] Move JWTs to httpOnly, Secure cookies if desired.
- [ ] Enable dependency + container image scanning in CI.
- [ ] Restrict `/metrics` exposure to the monitoring network.
