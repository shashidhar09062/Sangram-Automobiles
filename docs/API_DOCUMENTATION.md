# API Documentation

Base URL (via frontend proxy): `http://localhost:3000/api/v1`
Direct backend (local dev): `http://127.0.0.1:8000/api/v1`

All request and response bodies are JSON unless noted. Localised fields are returned as `{ "en": "...", "mr": "...", "kn": "..." }` with English fallback when a translation is empty.

Interactive OpenAPI docs are available in non-production environments at `/api/docs` and `/api/openapi.json` (disabled when `SAGRAM_ENVIRONMENT=production`).

## Common error format

```json
{ "detail": "Human readable message" }
```

Validation errors return FastAPI's standard `422` structure with per-field context.

## Public endpoints

### `GET /health`

Returns `{ "status": "ok", "service": "sangram-automobiles-api" }`. Used by Docker healthcheck.

### `GET /categories`

Active categories ordered by `sort_order`. Response `{ "items": [Category] }` where:

```json
{
  "id": 1, "slug": "trolleys-trailers",
  "name": { "en": "Trolleys & Trailers", "mr": "…", "kn": "…" },
  "sort_order": 1, "is_active": true
}
```

### `GET /products`

Query parameters:

| Param | Type | Notes |
|---|---|---|
| `category` | string | Category slug filter |
| `q` | string | Case-insensitive search over name/short description in en/mr/kn |
| `featured` | boolean | `true` / `false` |

Returns `{ "items": [Product] }` for active products in active categories.

**Product shape:**

```json
{
  "id": 1, "slug": "tractor-trolley", "category_id": 1,
  "category": { "id": 1, "slug": "trolleys-trailers", "name": {"en":"…","mr":"…","kn":"…"}, "sort_order": 1, "is_active": true },
  "name": {"en":"Tractor Trolley","mr":"…","kn":"…"},
  "short_description": {"en":"…","mr":"…","kn":"…"},
  "description": {"en":"…","mr":"…","kn":"…"},
  "applications": {"en":"line1\nline2","mr":"…","kn":"…"},
  "customization": {"en":"…","mr":"…","kn":"…"},
  "specs": [ { "label": {"en":"…","mr":"…","kn":"…"}, "value": {"en":"…","mr":"…","kn":"…"} } ],
  "quotation_only": true, "featured": true, "is_active": true, "sort_order": 1,
  "images": [ { "id": 1, "url": "/images/products/tractor-trolley/primary.webp", "alt": {"en":"…","mr":"…","kn":"…"}, "sort_order": 0, "is_primary": true } ],
  "primary_image": "/images/products/tractor-trolley/primary.webp",
  "created_at": "…", "updated_at": "…"
}
```

Seed products have `specs: []` by design; specifications are confirmed per quotation.

### `GET /products/{slug}`

Returns `{ "item": Product }`. `404` if missing, inactive, or in an inactive category.

### `GET /gallery`

Optional query `category` (gallery category slug/tag, e.g. `trolleys-trailers`). Returns `{ "items": [GalleryImage] }`:

```json
{ "id": 1, "url": "/images/products/tractor-trolley/primary.webp", "alt": {"en":"…","mr":"…","kn":"…"}, "category": "trolleys-trailers", "is_active": true, "sort_order": 1, "created_at": "…" }
```

## Enquiries

### `POST /enquiries`

Rate limited per client IP (`SAGRAM_ENQUIRY_RATE_LIMIT`, default 6 per 600 s). Returns `201` on creation, `200` if recognised as a recent duplicate.

Request body (`EnquiryIn`):

| Field | Required | Rules |
|---|---|---|
| `name` | yes | 2–100 chars, no control chars |
| `phone` | yes | matches `^\+?[0-9][0-9\s\-]{8,18}$`, 10–13 digits |
| `email` | no | valid email or empty |
| `state` | yes | must be one of the 36 Indian states/UTs allow-list |
| `city` | yes | 2–100 chars, no control chars |
| `product_slug` | no | must reference an active product (400 otherwise) |
| `product_name` | no | free text if no slug; final stored name prefers the product's English name |
| `quantity` | no | integer 1–10000 |
| `message` | yes | 5–1500 chars |
| `website` | no | honeypot — must be empty; non-empty returns 400 |

Responses:

```json
// 201
{ "id": 7, "reference": "SA-2026-00007", "duplicate": false, "created_at": "2026-12-16T…" }
// 200 duplicate within SAGRAM_DUPLICATE_WINDOW_SECONDS (default 300s), same phone + product_name + message
{ "id": 4, "reference": "SA-2026-00004", "duplicate": true, "created_at": "…" }
```

Errors: `400` honeypot/product unavailable, `422` validation, `429` rate limit with `Retry-After`. The reference is `SA-<year>-<5-digit id>`.

## Admin authentication

Cookie `sangram_admin` (HttpOnly, SameSite=Lax, Secure per config) or `Authorization: Bearer <jwt>`.

### `POST /admin/auth/login`

Rate limited per IP (default 10 per 900 s). Body `{ "email": "...", "password": "..." }` (password 8–128 chars).
`200` → `{ "user": { "id": 1, "email": "…", "name": "…" } }` and `Set-Cookie`. `401` for unknown email or wrong password (constant-shape message; timing equalised with a dummy Argon2 verify). `429` when limited.

### `POST /admin/auth/logout`

Clears the cookie. `200` `{ "ok": true }`.

### `GET /admin/auth/me`

`200` `{ "user": {…} }`; `401` if not authenticated/invalid/expired.

## Admin endpoints

All routes below require a valid admin session (401 otherwise). State-changing calls with an `Origin` header not matching `SAGRAM_CORS_ORIGINS` receive `403 Origin not allowed`.

### `GET /admin/overview`

```json
{
  "total_products": 4, "active_products": 4,
  "total_enquiries": 5, "pending_enquiries": 3,
  "enquiries_by_status": { "new": 3, "contacted": 2, "quoted": 0, "closed": 0 },
  "total_gallery": 12,
  "recent_enquiries": [ { "id": 6, "reference": "SA-2026-00006", "name": "…", "phone": "…", "product_name": "Tractor Trolley", "status": "new", "created_at": "…" } ]
}
```

### Products

| Method | Path | Description |
|---|---|---|
| `GET` | `/admin/products` | All products (including inactive) |
| `POST` | `/admin/products` | Create (`201`) — `ProductCreate`; validates category exists (400) and unique slug (409) |
| `PATCH` | `/admin/products/{product_id}` | Partial update — any `ProductUpdate` fields; unique slug check; `specs` replaces list if provided |
| `DELETE` | `/admin/products/{product_id}` | Delete product + cascade images; enquiries keep their product name snapshot (`product_id` set null) |
| `POST` | `/admin/products/{product_id}/images` | Add image (`201`) — `{url, alt_en, alt_mr, alt_kn, sort_order, is_primary}`; first image becomes primary automatically; setting primary clears others |
| `PATCH` | `/admin/products/{product_id}/images/{image_id}` | Update alt/sort/primary |
| `DELETE` | `/admin/products/{product_id}/images/{image_id}` | Delete image; promotes the next image if primary was removed |

`ProductCreate` fields (required unless noted): `slug` (lowercase letters/numbers/hyphens), `category_id`, `name_en`, `short_description_en` (≤500), `description_en` (≤6000), plus optional `*_mr`/`*_kn` translations, `applications_*`, `customization_*`, `specs` (≤30 entries with `label_en`, `value_en` required and optional `*_mr`/`*_kn`), `quotation_only` (default true), `featured` (false), `is_active` (true), `sort_order` (0–9999).

### Categories

| Method | Path | Description |
|---|---|---|
| `GET` | `/admin/categories` | All categories |
| `POST` | `/admin/categories` | Create (`201`), unique slug (409) |
| `PATCH` | `/admin/categories/{id}` | Update name/slug/order/active |
| `DELETE` | `/admin/categories/{id}` | Delete only when no products reference it (409 otherwise) |

### Enquiries

| Method | Path | Description |
|---|---|---|
| `GET` | `/admin/enquiries` | Query `status` (`new|contacted|quoted|closed`), `q` (name/phone/city/reference/product/message), `limit` (1–200, default 50), `offset`; returns `{ items, total }` ordered newest first |
| `GET` | `/admin/enquiries/{id}` | Single enquiry with `notes[]` |
| `PATCH` | `/admin/enquiries/{id}` | Body `{ status?, note? }`. Status change appends a `status` history note (`Status changed from X to Y`); a non-empty `note` appends a `note` entry |
| `POST` | `/admin/enquiries/{id}/notes` | Add `{ note, kind: "note"|"status" }` (`201`) |

Enquiry object fields: `id`, `reference`, `name`, `phone`, `email`, `state`, `city`, `product_id`, `product_name`, `quantity`, `message`, `status`, `source`, `created_at`, `updated_at`, and (for detail endpoints) `notes: [{ id, kind, note, created_at }]`. `ip_hash` is stored but never returned by the API.

### Gallery

| Method | Path | Description |
|---|---|---|
| `GET` | `/admin/gallery` | All gallery images (incl. inactive) |
| `POST` | `/admin/gallery` | Create (`201`) — `url` must be `/images/…`, `/uploads/…` or `https://…` without `..`; `category` slug-like; `alt_*`; `is_active`; `sort_order` |
| `PATCH` | `/admin/gallery/{image_id}` | Partial update; URL revalidated |
| `DELETE` | `/admin/gallery/{image_id}` | Delete |

### Uploads

`POST /admin/uploads` — multipart form field `file`. Requires admin auth.

- Allowed content types and decoded formats: JPEG, PNG, WebP.
- Max size `SAGRAM_MAX_UPLOAD_BYTES` (default 5 MB) → `413`.
- Validated/re-encoded with Pillow (verify + load); invalid image → `400`; other types → `415`.
- Dimensions must be 200–8000 px → `400` otherwise.
- EXIF orientation applied, converted to RGB, downscaled to max 2000 px width, saved as UUID WebP (`quality=86`).
- `201` response: `{ "url": "/uploads/<uuid>.webp", "width": 1600, "height": 1200, "filename": "<uuid>.webp" }`.

## Status codes summary

`200` OK · `201` Created · `400` Bad request/business rule · `401` Unauthenticated · `403` Origin not allowed · `404` Not found · `409` Conflict (duplicate slug, category in use) · `413` Payload too large · `415` Unsupported media type · `422` Validation error · `429` Rate limited · `500` Generic internal error (no internals leaked).
