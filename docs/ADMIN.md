# Admin — adding products, prices & real images

You add your own products (with original photos and prices) from the built-in admin panel.
No code or database editing required.

## 1. Log in as admin
- Go to `/login` and sign in with an admin account.
- Demo admin (from the seed): `admin@sufyanstore.example` / `Admin@12345`
  (change this in production — see `apps/api/prisma/seed.ts` or create your own admin).
- Once logged in as an admin, an **Admin** link appears in the navbar. Open `/admin`.

## 2. Add / edit a product
`/admin` → **+ Add product** (or **Edit** on any row).

Fields:
- **Name / Slug / SKU** — slug & SKU auto-fill from the name (editable). Slug and SKU must be unique.
- **Category** (required) and **Brand** (optional) — dropdowns come from your categories/brands.
- **Price**, **Discount price**, **Stock**, **Unit** (piece/kg/litre…).
- **Status** — `ACTIVE` shows it in the shop; `DRAFT`/`OUT_OF_STOCK`/`ARCHIVED` hide it.
- **Featured** — shows on the homepage deals row.
- **Short description / Description / Tags**.

## 3. Real images (two ways)
In the **Images** box:
- **Upload** — click *+ Upload* and choose one or more real photos (JPG/PNG/WebP/GIF, ≤ 5 MB each).
  They’re stored on the server and served at `/uploads/...`.
- **Add URL** — paste an external image URL and click *Add URL*.

The **first image is the main** one (MAIN badge). Reorder with ◀ ▶, remove with ✕.

Save → the product appears in the shop with your original images and prices.

## Where images are stored
- In Docker: a persistent volume `api_uploads` mounted at `/app/uploads` (survives restarts). Configured in `docker-compose.yml`.
- Locally (no Docker): `apps/api/uploads/` (override with `UPLOAD_DIR`). Max size via `MAX_UPLOAD_MB`.

## Prefer the API/curl?
```bash
# 1) get an admin token
TOKEN=$(curl -s -X POST http://localhost:4000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@sufyanstore.example","password":"Admin@12345"}' | jq -r .data.accessToken)

# 2) upload an image file -> returns { url }
URL=$(curl -s -X POST http://localhost:4000/api/v1/uploads \
  -H "Authorization: Bearer $TOKEN" -F "file=@/path/to/photo.jpg" | jq -r .data.url)

# 3) create a product with that image + price
curl -X POST http://localhost:4000/api/v1/products \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d "{\"name\":\"Fresh Apples\",\"slug\":\"fresh-apples\",\"sku\":\"APPLE1\",\"categoryId\":\"<CATEGORY_ID>\",\"price\":320,\"stock\":50,\"images\":[{\"url\":\"$URL\"}]}"
```
Get category IDs from `GET /api/v1/categories`.
