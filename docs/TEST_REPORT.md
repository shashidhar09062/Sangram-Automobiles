# Test Report

All checks below were executed against the final code in this project folder. No failures were skipped or suppressed.

## Summary

| Check | Result | Details |
|---|---|---|
| Backend API tests (pytest) | **13 passed**, 1 warning | Ran against PostgreSQL `sangram_test`; 3.30 s |
| Frontend ESLint (`npm run lint`) | **Pass** | No warnings/errors |
| Frontend TypeScript (`npm run typecheck`) | **Pass** | No errors |
| Frontend production build (`npm run build`) | **Pass** | Compiled successfully; 49/49 static pages generated |
| Browser QA (Chrome via playwright-core) | **62 / 62 passed** | Desktop 1440×900, mobile 390×844, tablet 820×1180; screenshots + `qa-results.json` in `qa-screenshots/` |
| Docker Compose build & startup | **Pass** | `docker compose build` succeeded; db/backend/frontend all `healthy` |
| Docker persistence test | **Pass** | Enquiry + uploaded image survived restart of `db` and `backend` containers |
| Release/QA data cleanup | **Pass** | 8 QA/test enquiries removed; seed data intact (4 products, 3 categories, 12 gallery, 1 admin); 0 enquiries remain |

Warnings observed (non-failing):
- pytest: `StarletteDeprecationWarning: Using httpx with starlette.testclient is deprecated; install httpx2 instead` from FastAPI's test client dependency chain — informational, tests pass.
- `next build`: warns that it ignored a `package-lock.json` in a parent directory outside the project; non-fatal. (Can be silenced with `outputFileTracingRoot`.)

## Backend tests (`backend/tests/test_api.py`)

Environment: PostgreSQL 16 test database (tables dropped/created and re-seeded per test; rate limiter disabled except in the rate-limit test).

Passing tests (13):

1. `test_health_and_security_headers` — health response + security headers present.
2. `test_public_catalogue` — categories, 4 products, search/filter, product detail, gallery.
3. `test_enquiry_persists_and_blocks_duplicates` — creates enquiry with `SA-YYYY-NNNNN` reference; duplicate returns `duplicate: true` and does not create another row.
4. `test_enquiry_validation` — rejects bad phone, invalid state, short message, invalid quantity, honeypot fill, inactive/missing product.
5. `test_enquiry_rate_limit` — returns 429 with `Retry-After` after limit.
6. `test_admin_routes_require_auth` — unauthenticated admin requests get 401.
7. `test_admin_login_logout_and_bad_credentials` — login sets cookie, `/me` works, wrong password 401, logout clears cookie.
8. `test_admin_csrf_origin_rejected` — admin mutation with disallowed Origin → 403.
9. `test_admin_product_lifecycle` — create/update, image add/update/delete/primary promotion, duplicate slug 409, delete product.
10. `test_admin_categories` — create/update, delete blocked while products exist, delete empty category.
11. `test_admin_enquiry_workflow` — list/filter/search, status change adds history note, note added, detail includes notes.
12. `test_admin_gallery_crud` — create/update/delete; invalid URL rejected.
13. `test_admin_upload_validation` — spoofed content type rejected (415), non-image rejected (400), oversized rejected (413), valid image converted to WebP and served.

## Frontend static checks

- ESLint: clean.
- TypeScript: clean.
- Build: 49 routes prerendered; route table includes `/en|/mr|/kn` pages for home, products, product detail (4 slugs), about, manufacturing, gallery, quote, contact, privacy, terms, admin, admin/login, plus `/_not-found`, `/robots.txt`, `/sitemap.xml`.

## Browser QA suite (`frontend/scripts/browser-qa.mjs`)

Real Chrome (`/usr/bin/google-chrome`, headless) via `playwright-core`. 62 checks, final run **62/62 passed**.

Areas covered:

- **Home:** `/` redirects to `/en`; hero headline; single `h1`; 4 product cards; all image URLs resolve (`200`); 3D canvas mounts on scroll; toolbar controls present.
- **Products:** page `h1`; 4 cards; search filters to dozer (1 result); category filter shows cultivator; product detail heading; 5 gallery thumbnails; thumbnail switches main image; lightbox opens/closes with Escape; "specifications confirmed on enquiry" message shown.
- **i18n:** Marathi and Kannada homepage headings translated; language switcher navigates to `/mr`.
- **Gallery:** page `h1`; 12 photographs; cultivator filter shows 3; lightbox opens, arrow navigation works, closes.
- **Manufacturing/About/Contact/Legal:** headings; real manufacturing photos loaded; contact page shows +91 86693 71998 and Shivgadikar1998@gmail.com; outdated phone number absent; privacy and terms pages render.
- **Quote:** product preselected from query string (`tractor-trolley`); empty submit shows validation errors; valid submission returns reference; success screen shows WhatsApp action.
- **Admin:** unauthenticated `/en/admin` redirects to login; wrong credentials rejected; dashboard overview loads with pending/recent enquiries; catalogue list; product editor opens; newly submitted enquiry appears; status update + internal note appear in history; gallery listing (≥12); sign out returns to login; expected 401 responses only for auth checks.
- **Links:** no broken internal links across home, products, and a product detail page.
- **Mobile (390×844, DPR 2):** zero horizontal overflow on home, products, product detail, quote; mobile menu opens and navigates; no page errors.
- **Tablet (820×1180):** zero horizontal overflow on home, products, product detail, quote; no page errors; screenshots captured.
- **Accessibility sanity:** every `<img>` has an `alt` attribute and every link/button on home/products/quote/gallery has an accessible name (this check caught 3 unnamed homepage thumbnail buttons, which were fixed with `aria-label`, then re-run clean).
- **3D fallback:** with WebGL disabled, canvas is not created and the "3D preview unavailable" fallback with photo is shown.
- **Console:** no unexpected console/page errors on desktop; only 4 expected `401 (Unauthorized)` network responses from admin auth checks.

Screenshots refreshed in `qa-screenshots/`: `home-desktop-full.png`, `home-tablet.png`, `home-mobile.png`, `products-desktop.png`, `products-tablet.png`, `products-mobile.png`, `product-detail-desktop.png`, `product-detail-tablet.png`, `product-detail-mobile.png`, `quote-form-desktop.png`, `quote-success-desktop.png`, `quote-tablet.png`, `gallery-desktop.png`, `manufacturing-desktop.png`, `home-3d-viewer.png`, `3d-webgl-fallback.png`, `admin-overview.png`, `admin-enquiries.png`, `admin-gallery.png`, `mobile-menu.png`, `home-mr.png`, `home-kn.png`.

### Visual review

Refreshed captures were inspected at desktop (1440 px), tablet (820 px) and mobile (390 px):

- Desktop home: header/top bar, hero with real dozer photo and caption, trust strip, 4-card machinery grid with real photos and category chips, dark featured showcase, 3D viewer with controls and labels, gallery/manufacturing sections, CTA and footer all render as designed.
- During visual review, the full-page capture initially showed the product-card row blank. Root cause: the scroll-reveal wrapper started content at `opacity: 0`; with busy frames the cards had not faded in when captured. Fix: `Reveal` now animates only vertical offset (`y`) and never hides content. Rebuilt, re-ran QA, and confirmed the card row is visible immediately in the refreshed desktop capture.
- Tablet: layout adapts to two-column product grid, spacing and header controls remain usable, no clipping.
- Mobile: stacked hero with photo, trust strip, single-column product cards, featured section and sticky WhatsApp float render cleanly without horizontal scroll.
- Product, gallery, quote, admin and 3D screenshots reviewed; no clipping or overlap defects found. (Full-page screenshots show the sticky header mid-page in some captures — a known Playwright full-page screenshot artifact, not a UI bug.)

## Docker verification

1. `docker compose config --quiet` — valid; services `db`, `backend`, `frontend`.
2. `docker compose build` — backend image (~370 MB) and frontend image (~2.17 GB) built successfully.
3. `docker compose up -d` — all three services reached `healthy` (`db` pg_isready, `backend` `/api/v1/health`, `frontend` `/en` fetch).
4. Through the frontend proxy on `http://127.0.0.1:3000`:
   - `/en` → 200, `/api/v1/health` → `{"status":"ok",...}`, `/api/v1/products` → 4 products, `/api/v1/gallery` → 12 items, `next/image` optimizer → 200.
   - Admin login via proxy succeeded (cookie set); `/api/v1/admin/auth/me` returned the admin user.
   - New enquiry created with reference `SA-2026-00001`; identical resubmission returned `duplicate: true` with the same reference; DB count inside container = 1.
   - Image uploaded through `/api/v1/admin/uploads` → converted to WebP, served via proxy `/uploads/<uuid>.webp` → 200.
5. `docker compose restart db backend` → services returned healthy; enquiry still present in PostgreSQL and uploaded image still served (named volumes `pgdata`, `backend_uploads`).
6. Test volumes/containers removed afterwards (`docker compose down -v`) so no test data or containers remain.

## Release/QA data cleanup

- Inspected all rows in `enquiries` and `enquiry_notes` in the local development database before deletion.
- Confirmed records were QA/test artefacts only: name `Test Farmer` or `QA Farmer <timestamp>`, phone `+919876543210` / `+91 98765 43210`, message starting `QA automation:` or `QA run ...`; all notes were `QA note: called the customer.` or status transitions generated by browser QA.
- No genuine business enquiries existed (project database created during development; no external customers). Removed **8** confirmed QA/test enquiries (and **10** associated notes) in total across cleanup passes, and reset the `enquiries`/`enquiry_notes` id sequences so the next real enquiry starts at `SA-<year>-00001`.
- Preserved: 4 products, 3 categories, 12 gallery images, 1 admin user. Final counts: `enquiries=0`, `enquiry_notes=0`, `products=4`, `categories=3`, `gallery_images=12`, `admin_users=1`.
- Removed temporary test upload files in `backend/tests/_uploads/` after the final test run. Docker Compose test volumes were removed.

## What was not tested / limitations

- No Lighthouse, axe-core or screen-reader audit was run; accessibility was reviewed through code inspection and lightweight automated checks (alt attributes, accessible names, keys/roles, overflow).
- No load/stress testing of the API or 3D performance profiling on physical low-end devices was performed; measurements are local single-client timings.
- No third-party penetration test; security review is implementation-based (see SECURITY_REPORT.md).
- Docker verification ran on this host with local images and a default Compose configuration (no HTTPS reverse proxy); production TLS/proxy behaviour is documented but not exercised.
- CI workflow was validated by configuration review and equivalent local command execution (pytest, lint, typecheck, build, Docker build), not by an actual GitHub-hosted run (no push permitted).
- GitHub Actions CI uses `docker compose build` in a separate job; total workflow duration on GitHub will vary with cache state.
