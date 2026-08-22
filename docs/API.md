# API Reference

Base URL: `/api/v1` · All responses use the envelope:
```json
{ "success": true, "data": { } }
```
Errors:
```json
{ "success": false, "message": "…", "errorCode": "PRODUCT_NOT_FOUND", "requestId": "…" }
```
Auth: send `Authorization: Bearer <accessToken>` for protected routes.

## Auth
| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/auth/register` | name, email, password, phone? | returns user + tokens |
| POST | `/auth/login` | email, password | returns user + tokens |
| POST | `/auth/refresh` | refreshToken | returns new accessToken |
| POST | `/auth/logout` | refreshToken? | revokes refresh token |
| GET | `/auth/me` | — | current user (auth) |

Example:
```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"customer@sufyanstore.example","password":"Customer@12345"}'
```

## Products
| Method | Path | Notes |
|---|---|---|
| GET | `/products` | query: `q, category, brand, minPrice, maxPrice, featured, sort, page, limit` |
| GET | `/products/:slug` | full detail incl. variants, images, reviews |
| POST | `/products` | admin/manager |
| PATCH | `/products/:id` | admin/manager |
| DELETE | `/products/:id` | admin (soft delete) |

`sort` ∈ `newest | price_asc | price_desc | popular`.

## Categories
`GET /categories`, `GET /categories/:slug`, `POST /categories` (admin).


## Brands
`GET /brands`, `POST /brands` (admin) {name, slug, logoUrl?}.

## Uploads (admin)
| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/uploads` | multipart, field `file` | `{ url, filename }` |
| POST | `/uploads/multiple` | multipart, field `files` (≤8) | `[{ url, filename }]` |

Allowed: JPG/PNG/WebP/GIF/AVIF, max `MAX_UPLOAD_MB` (default 5). Files are served at `/uploads/<filename>`.

## Admin products
| Method | Path | Notes |
|---|---|---|
| GET | `/products/admin/all` | all statuses (not deleted); query `q, status, page, limit` |
| GET | `/products/admin/:id` | full product for editing |

`POST /products` and `PATCH /products/:id` accept an `images` array (`[{url, alt?}]` or `[url]`) and a
`stock` number in addition to the product fields.

## Cart (auth)
`GET /cart`, `POST /cart/items` {productId, variantId?, quantity?}, `PATCH /cart/items/:id` {quantity}, `DELETE /cart/items/:id`, `DELETE /cart`.

## Orders (auth)
| Method | Path | Notes |
|---|---|---|
| POST | `/orders/checkout` | {addressId?, deliverySlot?, paymentMethod?, couponCode?} → creates order from cart |
| GET | `/orders/mine` | current user's orders |
| GET | `/orders/:id` | own order (or staff) |
| GET | `/orders/all` | admin/manager/support |
| PATCH | `/orders/:id/status` | staff — {status, note?} appends tracking |

## Users (auth)
`PATCH /users/me`, `GET /users/me/addresses`, `POST /users/me/addresses`, `DELETE /users/me/addresses/:id`, `GET /users` (admin).

## Health
`GET /health`, `GET /health/live`, `GET /health/ready`. Metrics: `GET /metrics` (Prometheus).

> A full OpenAPI/Swagger spec is a documented next step (see ROADMAP).
