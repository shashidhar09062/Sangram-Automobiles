# Database Schema

PostgreSQL 16. ORM definition: `backend/app/models.py` (SQLAlchemy 2 typed declarative models). Tables are created at startup via `Base.metadata.create_all` (no migration framework is bundled; see "Evolving the schema" below).

## Tables (7)

### `admin_users`

| Column | Type | Constraints / notes |
|---|---|---|
| `id` | integer | PK |
| `email` | varchar(255) | unique, indexed, not null |
| `name` | varchar(120) | not null, default `Admin` |
| `password_hash` | varchar(255) | not null — Argon2id hash |
| `is_active` | boolean | not null, default true |
| `created_at` | timestamptz | default UTC now |

### `categories`

| Column | Type | Constraints / notes |
|---|---|---|
| `id` | integer | PK |
| `slug` | varchar(120) | unique, indexed, not null |
| `name_en` / `name_mr` / `name_kn` | varchar(160) | not null (translations default empty) |
| `sort_order` | integer | not null, default 0 |
| `is_active` | boolean | not null, default true |

Relationship: one category → many products.

### `products`

| Column | Type | Constraints / notes |
|---|---|---|
| `id` | integer | PK |
| `slug` | varchar(140) | unique, indexed, not null |
| `category_id` | integer | FK → `categories.id` `ON DELETE RESTRICT`, indexed, not null |
| `name_en` / `name_mr` / `name_kn` | varchar(160) | `name_en` not null |
| `short_description_en/mr/kn` | text | not null, default `''` |
| `description_en/mr/kn` | text | not null, default `''` |
| `applications_en/mr/kn` | text | newline-separated list items |
| `customization_en/mr/kn` | text | not null, default `''` |
| `specs` | jsonb | array of `{label_en, label_mr, label_kn, value_en, value_mr, value_kn}`; defaults `[]` (seed deliberately empty) |
| `quotation_only` | boolean | not null, default true |
| `featured` | boolean | not null, default false |
| `is_active` | boolean | not null, default true |
| `sort_order` | integer | not null, default 0 |
| `created_at` | timestamptz | default UTC now |
| `updated_at` | timestamptz | default UTC now, updated on change |

Relationship: many images (`cascade="all, delete-orphan"`, ordered by `sort_order`).

### `product_images`

| Column | Type | Constraints / notes |
|---|---|---|
| `id` | integer | PK |
| `product_id` | integer | FK → `products.id` `ON DELETE CASCADE`, indexed, not null |
| `url` | varchar(500) | not null (`/images/...`, `/uploads/...` or https URL) |
| `alt_en` / `alt_mr` / `alt_kn` | varchar(300) | not null, default `''` |
| `sort_order` | integer | not null, default 0 |
| `is_primary` | boolean | not null, default false (API guarantees at most one primary per product) |

### `gallery_images`

| Column | Type | Constraints / notes |
|---|---|---|
| `id` | integer | PK |
| `url` | varchar(500) | not null |
| `alt_en` / `alt_mr` / `alt_kn` | varchar(300) | not null, default `''` |
| `category` | varchar(80) | not null, default `products` (seed uses category slugs) |
| `is_active` | boolean | not null, default true |
| `sort_order` | integer | not null, default 0 |
| `created_at` | timestamptz | default UTC now |

### `enquiries`

| Column | Type | Constraints / notes |
|---|---|---|
| `id` | integer | PK |
| `reference` | varchar(40) | unique, indexed, not null — `SA-<year>-<id:05d>` assigned after flush |
| `name` | varchar(120) | not null |
| `phone` | varchar(30) | indexed, not null |
| `email` | varchar(255) | not null, default `''` |
| `state` | varchar(80) | not null (validated against Indian states/UTs) |
| `city` | varchar(120) | not null |
| `product_id` | integer | FK → `products.id` `ON DELETE SET NULL`, nullable |
| `product_name` | varchar(160) | snapshot at submission; not null, default `''` |
| `quantity` | integer | nullable |
| `message` | text | not null |
| `status` | varchar(30) | indexed, not null, default `new`; allowed `new`, `contacted`, `quoted`, `closed` |
| `source` | varchar(30) | not null, default `website` |
| `ip_hash` | varchar(64) | not null, default `''` — 32-hex-char SHA-256 prefix of `"{ip}:{jwt_secret}"`; never exposed by API |
| `created_at` | timestamptz | default UTC now |
| `updated_at` | timestamptz | default UTC now, updated on change |

Relationship: many `enquiry_notes` (`cascade="all, delete-orphan"`, newest first).

### `enquiry_notes`

| Column | Type | Constraints / notes |
|---|---|---|
| `id` | integer | PK |
| `enquiry_id` | integer | FK → `enquiries.id` `ON DELETE CASCADE`, indexed, not null |
| `kind` | varchar(20) | not null, default `note`; values `note` or `status` |
| `note` | text | not null |
| `created_at` | timestamptz | default UTC now |

## Relationships overview

```
categories 1 ──── * products 1 ──── * product_images
                         │
                         │ (SET NULL on delete)
                         ▼
                     enquiries 1 ──── * enquiry_notes

gallery_images (standalone)
admin_users (standalone)
```

Deleting a product cascades its images and preserves enquiry history (product name snapshot kept, `product_id` nulled). Deleting an enquiry cascades its notes. Deleting a category is blocked while products still reference it.

## Seed data

`backend/app/seed.py` / `seed_data.py`; invoked at startup (`SAGRAM_AUTO_SEED=true`) with `only_if_empty` semantics for the catalogue, and by `python -m scripts.seed`:

- 1 admin user from `SAGRAM_ADMIN_EMAIL` / `SAGRAM_ADMIN_PASSWORD` / `SAGRAM_ADMIN_NAME` (created only if that email does not exist; password is never overwritten unless `--reset-admin-password` is passed to the CLI).
- 3 categories: Trolleys & Trailers, Dozers & Levelers, Cultivators (EN/MR/KN).
- 4 products with 12 product images total: Tractor Trolley (5), Tractor Front Dozer (2), Tractor Land Leveler (2), Tractor Cultivator (3). Specs are intentionally empty (`[]`), `quotation_only=true`; featured flags: trolley, dozer, cultivator.
- 12 gallery images mapped to the same verified photographs.

Seeding is idempotent: existing rows are matched by slug/URL and not duplicated. Gallery records are inserted only when the gallery table is empty.

## Data handling notes

- No customer payment data, passwords, or sensitive identifiers are stored. Enquiry phone/email/state/city/message are stored to allow the business to respond.
- Client IP is never stored in plaintext; only a salted hash prefix is kept for abuse diagnostics.
- All timestamps are timezone-aware UTC.
- Character sets are UTF-8 (Marathi/Kannada stored directly in text columns/JSONB).

## Evolving the schema

There is no Alembic migration setup in this delivery; `create_all` creates missing tables on a fresh database. For production schema changes after going live, add Alembic (or run explicit SQL migrations) before altering columns, since `create_all` does not modify existing tables. For this initial release, the schema is created from scratch on first start.

## Local development database

A project-local cluster was used during development on port **55432** (user `sangram`, databases `sangram` and `sangram_test`) because host ports 5432/5433 were occupied. Docker Compose uses its own PostgreSQL 16 service with a named volume and does not depend on the local cluster.
