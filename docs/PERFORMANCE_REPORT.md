# Performance Report

Scope: implementation-level performance decisions and the measurements taken on the local production build (`next build` + `next start`, FastAPI/uvicorn, PostgreSQL 16 local). No Lighthouse or real-device field data was collected; figures below are reproducible local measurements.

## Frontend delivery strategy

- **Static prerendering:** `next build` generates **49 static routes** (marketing pages × 3 locales, 4 product detail pages × 3 locales, admin shell × 3, 404, sitemap, robots). Product pages use `generateStaticParams`. Responses are served from Next's prerendered HTML with no per-request database dependency for the public catalogue; if the API is unreachable, pages still build/render from the verified fallback catalogue (`lib/catalog.ts`).
- **Images:** all photography is local WebP (15 files, 3.9 MB total for the whole `frontend/public/images` folder) served through `next/image` with AVIF/WebP negotiation and responsive widths. Below-the-fold images are lazy; the hero uses `priority` + `fetchPriority="high"` with `sizes="(max-width: 1024px) 100vw, 55vw"` to improve LCP. `next/image` re-encodes on demand; optimizer request verified `200`.
- **Fonts:** Fraunces, Manrope, Noto Sans Devanagari and Noto Sans Kannada loaded via `next/font/google` — self-hosted at build time, `display: swap`, so no runtime request to Google Fonts and no render-blocking third-party font CSS.
- **3D bundle isolation:** Three.js/R3F/Drei are loaded with `next/dynamic` (`ssr: false`) inside `ThreeViewer`, and the canvas is only mounted via `IntersectionObserver` when the viewer approaches the viewport. This keeps the Three.js stack out of the initial page JS execution path and off pages that never scroll to it. `PerformanceMonitor` from Drei adapts DPR if frame rate drops; reduced-motion users initially get auto-rotate off.
- **JavaScript footprint:** React 19 + Next 16 App Router; only three runtime UI libraries are bundled (framer-motion for small reveal/hover animations, R3F + drei + three for the viewer). No icon library, no chart/UI kit, no analytics or third-party tags.
- **CSS:** Tailwind CSS v4 output; single global stylesheet with design tokens; no component library CSS.
- **HTTP caching:** static assets under `/_next/static` and `/images` are served with Next's immutable/long-lived caching in production; images optimized with AVIF/WebP. `next.config.ts` sets `poweredByHeader: false`.
- **Middleware/proxy:** `/api/*` and `/uploads/*` are rewritten at the Next layer, avoiding an extra client CORS round-trip and keeping the browser on one origin.

## Backend efficiency

- SQLAlchemy 2 with `selectinload` for product images/category — avoids N+1 queries on catalogue and detail endpoints.
- Indexed columns used by filters/queries: `products.slug`, `categories.slug`, `enquiries.status`, `enquiries.phone`, foreign keys (`category_id`, `product_id`, `enquiry_id`), `admin_users.email`, `enquiries.reference`.
- Connection pool with `pool_pre_ping=True`; sessions closed per request via dependency.
- Stateless JWT auth avoids a session lookup table; password hashing (Argon2) happens only at login/seed, not per request.
- In-memory rate limiter is O(1) amortised (deque per key) with a lock; fine for a single-process deployment.
- Seeds are idempotent and run once at startup (`only_if_empty` for catalogue); `--reset-admin-password` is opt-in.
- Uploads are re-encoded once with Pillow, resized to ≤2000 px and stored as WebP q86, controlling storage and delivery weight.

## Measured results (local, warmed production server)

Command: `curl -s -o /dev/null -H "Accept-Encoding: gzip, br" -w ...` three runs per URL against `http://127.0.0.1:3000`.

| URL | HTTP | TTFB (3 runs) | Compressed body |
|---|---|---|---|
| `/en` (home HTML) | 200 | 0.021 s · 0.006 s · 0.008 s | 27.2 KB |
| `/en/products` | 200 | 0.030 s · 0.013 s · 0.004 s | 15.0 KB |
| `/en/products/tractor-trolley` | 200 | 0.006 s · 0.005 s · 0.006 s | 15.6 KB |
| `/api/v1/products` (JSON) | 200 | 0.010 s · 0.010 s · 0.007 s | 3.9 KB |
| `/api/v1/health` | 200 | 0.002 s · 0.004 s · 0.002 s | 51 B |

- `next build`: compiled successfully, 49/49 static pages generated (~1–2 s generation on this machine after compile; the build also warns about `outputFileTracingRoot` because a parent lockfile exists outside the frontend, which is non-fatal).
- Image optimizer: `GET /_next/image?url=%2Fimages%2Fhero%2Fhero-dozer.webp&w=828&q=75` → 200.
- Total served image asset payload: 3.9 MB across 15 WebP files; individual files 184–332 KB (originals are up to 449 KB JPEG), delivered at responsive sizes by `next/image`.
- Docker healthchecks use lightweight Python standard-library HTTP requests (backend) and Node `fetch` (frontend); first healthy status observed within the 15–20 s start period on this machine.
- Backend pytest suite runs in ~3.3 s against a real PostgreSQL test database.

These are local development-machine numbers intended to confirm there is no obvious bottleneck; they are not a substitute for production monitoring or Lighthouse testing.

## Known performance considerations / future improvements

- The product detail pages embed the full product payload per locale (three languages) in server HTML; acceptable at 4 products with small text fields, but for a much larger catalogue consider limiting serialized locales.
- The 3D scene is procedural geometry (no external model/texture files), which keeps its download tiny, but GPU/CPU cost is non-trivial on low-end mobiles; the viewer mitigates this with lazy mounting, adaptive DPR (`PerformanceMonitor`), reduced-motion default, and the photo fallback. On slower devices the canvas still renders shadows; using `ContactShadows` resolution could be reduced further if needed.
- All product cards and content are always visible from first paint (scroll reveals only animate vertical rise, not opacity), protecting perceived performance and LCP.
- No CDN/cache headers for uploaded files were tuned beyond static serving; a production reverse proxy (Nginx/CloudFront/Cloudflare) should add `Cache-Control` for `/uploads/*` and `/images/*`.
- No image `blur` placeholders are used; with local static WebP assets this has minimal impact.
- The backend currently runs as a single uvicorn worker in Docker; scale horizontally behind a proxy if traffic grows (move rate limiting to a shared store).
- `npm audit`/Lighthouse/WebPageTest baselines were not run as part of this delivery (see TEST_REPORT for what was verified).
