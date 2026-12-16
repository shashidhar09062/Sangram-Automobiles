# Sangram Automobiles — Sangram Agro Engineering

Premium agricultural machinery website for **Sangram Automobiles / Sangram Agro Engineering**, Muchandi, Taluka Jat, District Sangli, Maharashtra.

- **Business contact (verified):** +91 86693 71998 (phone / WhatsApp) · Shivgadikar1998@gmail.com
- **Workshop:** Jat–Vijaypur Road, Muchandi, Taluka Jat, District Sangli, Maharashtra, India
- **Service region:** Maharashtra & Karnataka
- **Instagram:** [@sangram_agro_engineering](https://www.instagram.com/sangram_agro_engineering/)

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16.5 (App Router), React 19, TypeScript 5.9, Tailwind CSS v4, Framer Motion, React Three Fiber + Drei + Three.js |
| Backend | FastAPI, SQLAlchemy 2, psycopg 3, Pydantic v2, PyJWT, Argon2, Pillow |
| Database | PostgreSQL 16 |
| Runtime | Docker + Docker Compose (local development also runs natively) |
| CI | GitHub Actions (`.github/workflows/ci.yml`) |
| QA | pytest (API) + custom Chrome/Playwright-core suite (`frontend/scripts/browser-qa.mjs`) |

## Features

- Trilingual site **English / मराठी / ಕನ್ನಡ** with locale-prefixed routes (`/en`, `/mr`, `/kn`).
- Pages: Home, Products, 4 product detail pages, About, Manufacturing, Gallery, Request a Quote, Contact, Privacy Policy, Terms & Conditions, Admin.
- Verified catalogue: Tractor Trolley, Tractor Front Dozer, Tractor Land Leveler, Tractor Cultivator (real workshop photography; no fabricated specifications).
- Genuine interactive **3D tractor trolley viewer** (procedural, clearly marked conceptual) with rotate/zoom/pan, reset, auto-rotate, fullscreen, lazy mount, adaptive quality, reduced-motion support and graceful fallback.
- Enquiry/quote form with server-side validation, honeypot, rate limiting, duplicate protection and WhatsApp continuation.
- Cookie-authenticated **admin dashboard** (`/en/admin`): overview, product/category/image management, enquiry status + notes, gallery management, validated image uploads.
- SEO: metadata, hreflang alternates, canonical URLs, Open Graph, JSON-LD, `sitemap.xml`, `robots.txt`.
- Delivery documents in [`docs/`](docs/).

## Repository layout

```
.
├── backend/               FastAPI API, SQLAlchemy models, seed data, pytest suite
├── frontend/              Next.js application, dictionaries, components, browser QA
├── docs/                  Delivery documentation (architecture, API, security, testing, etc.)
├── public/images/         Original photographs (preserved unmodified) + organised WebP
├── scripts/               Asset organisation script
├── qa-screenshots/        Browser QA captures (generated, git-ignored)
├── docker-compose.yml     PostgreSQL + backend + frontend stack
├── .env.example           Compose environment template
└── .github/workflows/     CI pipeline
```

## Quick start — Docker Compose (recommended)

1. Copy `.env.example` to `.env` and set strong values for `POSTGRES_PASSWORD`, `SAGRAM_JWT_SECRET`, `SAGRAM_ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL` and `SAGRAM_CORS_ORIGINS`.
2. Start the stack:

   ```bash
   docker compose up -d --build
   ```

3. Open http://localhost:3000 — admin at http://localhost:3000/en/admin.
4. Health checks: `docker compose ps` (all services `healthy`), `curl http://localhost:3000/api/v1/health`.

See [`docs/DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md) for production notes.

## Quick start — local development

Prerequisites: Node 22, Python 3.14, PostgreSQL 16.

```bash
# 1. Database (project-local cluster on port 55432)
PATH=/usr/lib/postgresql/16/bin:$PATH pg_ctl -D .pgdata \
  -o "-p 55432 -k $PWD/.pgrun -c listen_addresses=127.0.0.1" -l .pgrun/postgres.log start

# 2. Backend
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements-dev.txt
cp .env.example .env   # then edit values
.venv/bin/python -m scripts.seed
.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000

# 3. Frontend (new terminal)
cd frontend
npm ci
npm run build && npm start     # http://localhost:3000
```

The Next.js app proxies `/api/*` and `/uploads/*` to `BACKEND_INTERNAL_URL` (default `http://127.0.0.1:8000`).

### Default development admin account

Defined in `backend/.env` (seeded only when the admin table is empty):

- Email: `admin@sangramautomobiles.in`
- Password: `SangramAdmin@2026`

**Change these before any public deployment.** The password is hashed with Argon2; only the hash is stored.

## Verification

```bash
# Backend API tests (uses PostgreSQL database `sangram_test`)
cd backend && .venv/bin/python -m pytest -q

# Frontend checks
cd frontend && npm run lint && npm run typecheck && npm run build

# Browser QA (needs local backend on :8000, frontend on :3000, Google Chrome)
node scripts/browser-qa.mjs
```

## Documentation

| Document | Contents |
|---|---|
| [PROJECT_ARCHITECTURE.md](docs/PROJECT_ARCHITECTURE.md) | System design, data flow, frontend/backend structure |
| [IMAGE-INVENTORY.md](docs/IMAGE-INVENTORY.md) | Every source photograph, mapping to served WebP, exclusions |
| [DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | Colours, typography, components, motion, accessibility |
| [WEBSITE_IMPLEMENTATION_REPORT.md](docs/WEBSITE_IMPLEMENTATION_REPORT.md) | Complete feature-by-feature delivery report |
| [API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) | Every endpoint, payload, response, status code |
| [DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) | Tables, columns, relationships, seed strategy |
| [SECURITY_REPORT.md](docs/SECURITY_REPORT.md) | Controls, threat considerations, hardening checklist |
| [PERFORMANCE_REPORT.md](docs/PERFORMANCE_REPORT.md) | Build/render strategy, assets, 3D viewer, measured notes |
| [TEST_REPORT.md](docs/TEST_REPORT.md) | Automated test + browser QA results |
| [DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) | Docker, environment configuration, production checklist |

## Known limitations

- No AI-generated support imagery: two image-generation attempts timed out, so the site uses only real business photography (permitted and, for a manufacturer site, preferable). No invented product imagery is shown.
- Product technical specifications are intentionally not published — they are confirmed per quotation, as the business requested.
- The 3D viewer is a procedural stylised concept model, not a CAD/GLB replica of a specific build; it is labelled as conceptual in the UI.
- Rate limiting is in-memory (single backend process). For multi-replica deployments use a shared store (e.g. Redis).
- No outbound email notifications on enquiry; the customer continues on WhatsApp / phone, and admins see enquiries in the dashboard.
- AI image generation and external services are not used.
