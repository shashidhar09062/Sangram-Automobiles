# Project Architecture

## Overview

```
Browser (en / mr / kn)
   │
   ▼
Next.js 16 App Router — frontend/ (port 3000)
   │  • Server Components fetch catalogue via BACKEND_INTERNAL_URL
   │  • Fallback static catalogue if API unreachable at build/render
   │  • Rewrites /api/* and /uploads/* → backend
   ▼
FastAPI — backend/ (port 8000, /api/v1)
   │  • SQLAlchemy 2 ORM + psycopg 3
   ▼
PostgreSQL 16 (port 5432 in Docker; project-local 55432 in dev)
```

The browser only talks to the frontend origin. Next.js proxies API and upload paths to the backend, which keeps cookies same-origin and avoids CORS preflight in normal navigation. The backend additionally enforces an Origin allow-list on admin mutations.

## Frontend architecture

- **Routing:** all pages live under `src/app/[locale]/` (`en`, `mr`, `kn`). The root `src/app/[locale]/layout.tsx` renders `<html lang>` and fonts. Two route groups:
  - `(site)/` — public pages wrapped with header, footer and WhatsApp float.
  - `admin/` — dashboard and login with their own layout (no public chrome).
- **`/` redirect** → `/en` via `next.config.ts`.
- **Static generation:** locale pages and product detail pages (`generateStaticParams` for 4 products × 3 locales) are prerendered at build. Product pages use ISR/revalidation-friendly data fetching via `lib/api.ts` with `cache: "no-store"` only for admin/client calls; public catalogue uses the backend when available and falls back to `lib/catalog.ts` (seed-equivalent bundled data) during build or backend downtime.
- **i18n:** `src/i18n/config.ts` lists locales; `dictionaries/{en,mr,kn}.ts` are fully typed against the English dictionary (`Dictionary = typeof en`) so missing keys fail typecheck. `LanguageSwitcher` maps the current path across locales.
- **Data layer (`src/lib/`):**
  - `api.ts` — server-side fetch helpers against `BACKEND_INTERNAL_URL`.
  - `catalog.ts` — verified fallback catalogue (same content as backend seed).
  - `types.ts` — shared product/category/gallery types.
  - `site.ts` — single source of truth for phone, WhatsApp, email, address, regions, Instagram, map URL, social links.
  - `metadata.ts` — canonical/hreflang/OG metadata builder.
  - `admin-api.ts` — credentialed fetch wrapper for admin endpoints with error normalisation.
- **Components:** presentational primitives in `src/components/`, home sections in `components/home/`, admin modules in `components/admin/`, 3D in `components/three/`.
- **Styling:** Tailwind v4 with design tokens in `src/app/globals.css`; no CSS framework beyond Tailwind.
- **Images:** `next/image` with AVIF/WebP formats; local assets under `frontend/public/images`. Uploaded images (`/uploads/...`) are served through the proxy.

### 3D viewer design

`components/three/three-viewer.tsx` is a client wrapper that:

1. Detects WebGL support before mounting; otherwise (or on render error caught by an error boundary) shows a labelled static fallback photograph plus a notice.
2. Uses `IntersectionObserver` to mount the heavy canvas only when scrolled near the viewport, and `next/dynamic` (`ssr: false`) to keep Three.js out of the initial JS bundle.
3. Renders `trolley-scene.tsx` — a procedural R3F scene (box-section tray, chassis, drawbar, wheels/tyres, hitching eye, brass trim) on a plinth with soft contact shadows — via `Canvas`, `OrbitControls`, `ContactShadows` and `PerformanceMonitor`.
4. Toolbar: Reset view, Auto-rotate toggle (off by default when reduced motion is preferred), Fullscreen (Fullscreen API with graceful failure). Controls support drag rotate, wheel/pinch zoom, right-drag pan.
5. Clearly labels the model **conceptual** and notes that dimensions/configuration are confirmed on enquiry.

### Accessibility and SEO in the frontend

- `generateMetadata` per route supplies title, description, canonical and `hreflang` alternates for `en`, `mr`, `kn`, plus `x-default`.
- JSON-LD (`LocalBusiness`/`Organization`, `Product` where truthful, `BreadcrumbList`) is embedded on relevant pages; no invented ratings or prices.
- `src/app/sitemap.ts` and `src/app/robots.ts` emit localized URLs from `NEXT_PUBLIC_SITE_URL`.

## Backend architecture

`backend/app/`:

| Module | Responsibility |
|---|---|
| `config.py` | `Settings` via pydantic-settings (`SAGRAM_*` env vars / `.env`) |
| `database.py` | SQLAlchemy engine (`pool_pre_ping`), session factory, `Base`, `get_db` |
| `models.py` | 7 ORM models (see DATABASE_SCHEMA.md) |
| `schemas.py` | Pydantic v2 request validation (slug, phone, state enum, safe image URL, length limits, honeypot, status literals) |
| `serializers.py` | API response shaping incl. localized `{en, mr, kn}` values with English fallback |
| `security.py` | Argon2 password hashing, JWT create/decode (HS256) |
| `deps.py` | `get_current_admin` — reads `sangram_admin` cookie or Bearer token, validates JWT + active user |
| `rate_limit.py` | Thread-safe in-memory sliding-window limiter with `Retry-After` |
| `seed.py` / `seed_data.py` | Idempotent seeding of admin, 3 categories, 4 products + images, 12 gallery photos |
| `main.py` | FastAPI app, lifespan (create tables + auto-seed), CORS, CSRF Origin check middleware, security headers, safe exception handler, routers, static `/uploads` |
| `routers/public.py` | Health, categories, products (filter/search), product detail, gallery |
| `routers/enquiries.py` | Enquiry creation with rate limit, honeypot, duplicate window, reference generation, IP hash |
| `routers/admin_auth.py` | Login/logout/me with timing-equalised credential check and rate limit |
| `routers/admin.py` | Overview, products, product images, categories, enquiries + notes, gallery, uploads |
| `scripts/seed.py` | CLI seed entrypoint (used by Docker CMD) |

### Request safety pipeline

1. Security headers added to every response (`nosniff`, `DENY` framing, referrer policy, permissions policy, COOP; HSTS only when `SAGRAM_ENVIRONMENT=production`).
2. CORS restricted to configured origins with credentials.
3. Admin state-changing requests with an `Origin` header not in the allow-list are rejected with 403.
4. Admin routes require a valid JWT cookie/Bearer token and active admin user.
5. Inputs validated by Pydantic schemas; DB errors are translated to 4xx, unexpected errors to a generic 500 without stack traces.
6. Public enquiry endpoint applies sliding-window rate limiting, honeypot check, duplicate-window check and stores only a salted SHA-256 prefix of the client IP.
7. Uploads: auth required, MIME allow-list, size cap enforced while reading, Pillow verify + re-encode to WebP (defeats polyglot/malicious payloads), dimension bounds, random UUID filename.

## Authentication flow

1. `POST /api/v1/admin/auth/login` with email/password. On success a JWT (HS256, `sub` = user id, `iat`, `exp`, default 12 h) is set as `sangram_admin`; `HttpOnly`, `SameSite=Lax`, `Path=/`, and `Secure` when `SAGRAM_COOKIE_SECURE=true`.
2. Admin frontend calls `GET /api/v1/admin/auth/me` on load; unauthenticated requests get 401 and the UI redirects to the locale login page.
3. All admin API calls use `credentials: "include"`.
4. Logout clears the cookie; JWTs are stateless and expire after the configured lifetime.

## Configuration & environments

| Setting | Local dev | Docker Compose |
|---|---|---|
| `SAGRAM_DATABASE_URL` | project-local PostgreSQL on port 55432 | `db:5432` service |
| `BACKEND_INTERNAL_URL` | `http://127.0.0.1:8000` | `http://backend:8000` (build arg + runtime) |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | `${NEXT_PUBLIC_SITE_URL}` build arg + runtime |
| `SAGRAM_ENVIRONMENT` | `development` | `production` (docs disabled, HSTS on) |
| Public port | 3000 (next start) + 8000 (uvicorn) | 3000 only; backend/db internal |

## Testing architecture

- `backend/tests/` uses a dedicated PostgreSQL test database (`sangram_test`), truncates all tables and re-seeds before each test, disables rate limiting except in the dedicated rate-limit test (which re-enables via `monkeypatch`).
- `frontend/scripts/browser-qa.mjs` drives real Chrome via `playwright-core` with three contexts/levels: desktop (1440×900), mobile (390×844, DPR 2) and tablet (820×1180) checks, validating content, images, links, forms, admin workflows, 3D/fallback behaviour and console cleanliness. It writes screenshots and `qa-results.json` to `qa-screenshots/`.

## Container topology

`docker-compose.yml` defines:

- `db` — `postgres:16-alpine`, named volume `pgdata`, `pg_isready` healthcheck.
- `backend` — built from `backend/Dockerfile` (python:3.14-slim, non-root `app`), waits for `db` healthy, runs `scripts.seed` then uvicorn, named volume `backend_uploads` for uploads, HTTP healthcheck on `/api/v1/health`.
- `frontend` — built from `frontend/Dockerfile` (node:22-bookworm-slim, multi-stage, non-root `app`, dev deps pruned), waits for `backend` healthy, exposes `${FRONTEND_PORT:-3000}:3000`, healthcheck via `fetch('/en')`, proxies to backend internally.
