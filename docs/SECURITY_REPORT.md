# Security Report

Scope: the delivered Next.js frontend, FastAPI backend and PostgreSQL schema, plus Docker/CI configuration. This is a defence-in-depth review of what is implemented; it is not a third-party penetration test.

## Implemented controls

### Authentication & session management

- Admin passwords are hashed with **Argon2id** (`argon2-cffi` `PasswordHasher` defaults). Plaintext passwords are never stored or logged; the default seed password exists only in local env files/Compose environment variables.
- Login uses JWT (`PyJWT`, HS256) signed with `SAGRAM_JWT_SECRET`; token payload carries `sub` (admin id), `iat`, `exp` (default 12 h) only.
- Session token is stored in an **HttpOnly, SameSite=Lax** cookie (`sangram_admin`), `Path=/`, with `Secure` enabled when `SAGRAM_COOKIE_SECURE=true`. It is not readable by JavaScript and not placed in localStorage.
- `GET /admin/auth/me` validates token signature, expiry, that the admin still exists and `is_active`.
- Login failures return the same generic message for unknown email and wrong password; a dummy Argon2 verify equalises timing for unknown emails. Login is rate limited per IP (10 per 15 min default).
- Logout deletes the cookie.
- Admin routes (`/api/v1/admin/*`) are protected by a router-level `Depends(get_current_admin)`; unauthenticated requests return 401 (verified by tests and browser QA).

### CSRF & cross-origin protection

- Cookie is SameSite=Lax, mitigating cross-site form POSTs.
- Backend middleware rejects any `POST/PUT/PATCH/DELETE` under `/api/v1/admin` whose `Origin` header is present and not in `SAGRAM_CORS_ORIGINS` (403). Tested (`test_admin_csrf_origin_rejected`).
- CORS allows only configured origins, with credentials and a narrow method/header set.

### Input validation & abuse prevention

- All request bodies validated with Pydantic v2: length bounds, slug regex, phone regex + digit count, explicit Indian state/UT allow-list, email validation, control-character rejection, numeric bounds, enum literals for status.
- Image URLs restricted to `/images/...`, `/uploads/...` or `https://...` and rejected if containing `..`.
- Enquiry form: hidden honeypot field rejects bot submissions; duplicate submissions (same phone + product + message within 300 s) return the existing reference instead of creating spam rows; per-IP sliding-window rate limit (6 per 10 min default) with `Retry-After`; only a salted SHA-256 prefix of the client IP is stored (`ip_hash`), never returned in APIs.
- Login rate limit per IP; both limiters are thread-safe.

### Upload security

- Admin authentication required.
- Content-Type allow-list (JPEG/PNG/WebP) plus decoded format verification via Pillow `verify()` and `load()` — content sniffing prevents forged MIME uploads.
- Size limit enforced while reading (default 5 MB; reads `limit + 1` bytes) → 413.
- Minimum/maximum dimensions (200–8000 px); EXIF orientation applied; image decoded and **re-encoded to WebP** with a random UUID filename (no user-controlled path or extension), removing any embedded script/polyglot payload and metadata.
- Uploaded files served as static files from a dedicated uploads volume; filenames unguessable UUID hex.

### Output & error handling

- ORM (SQLAlchemy) is used throughout with parameter binding — no hand-built SQL containing user input.
- Pydantic serializers shape responses explicitly; `password_hash`, `ip_hash` and internal fields are never serialised.
- Generic exception handler returns `{"detail":"Internal server error"}` with status 500 and no stack trace. FastAPI validation errors expose field messages only.
- No `dangerouslySetInnerHTML` of user content; enquiry text is rendered as text (React escaping) in the admin UI.
- JSON-LD is generated from static/config/server data, not raw enquiry input.

### HTTP security headers

Applied by Next.js (`next.config.ts`) on all frontend responses and by FastAPI middleware on all API responses:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Cross-Origin-Opener-Policy: same-origin` (backend)
- `Strict-Transport-Security: max-age=31536000; includeSubDomains` (backend only when `SAGRAM_ENVIRONMENT=production`)
- `poweredByHeader: false` in Next.js (no `X-Powered-By`).
- Verified with `curl -I http://127.0.0.1:3000/en`: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` present; no `X-Powered-By`.

### Secrets & configuration

- All secrets come from environment variables (`SAGRAM_*`, Compose `.env`); `.gitignore` excludes `.env` and `.env.*` while keeping `.env.example` templates.
- No API keys or third-party services are integrated; there are no outbound secrets to leak.
- Docker images run as non-root `app` users; only the frontend port is published by Compose (database and backend stay on the internal network).

### Dependencies

- Runtime dependencies pinned to exact versions in `backend/requirements.txt` and `frontend/package-lock.json`; Docker builds use `npm ci`.
- Frontend uses current stable releases (Next.js 16.5.2, React 19.3.1, three 0.187.0, etc.). `npm audit`/`pip-audit` were not run as part of this delivery (no audit tooling installed offline); run them in CI or before go-live as a routine check.

## Verified by automated tests

- Unauthenticated access to all admin endpoints returns 401 (`test_admin_routes_require_auth`).
- Bad credentials rejected with 401; cookie set on valid login; cleared on logout (`test_admin_login_logout_and_bad_credentials`).
- Cross-origin admin mutation rejected with 403 (`test_admin_csrf_origin_rejected`).
- Enquiry validation rejects invalid phone/state/message/quantity and honeypot fills (`test_enquiry_validation`).
- Duplicate submissions return the same reference and do not create extra rows (`test_enquiry_persists_and_blocks_duplicates`).
- Sliding-window rate limit returns 429 with `Retry-After` (`test_enquiry_rate_limit`).
- Upload rejects spoofed content type, non-image bytes, and oversized files (`test_admin_upload_validation`).
- Security headers verified (`test_health_and_security_headers`).
- Browser QA confirms admin redirect to login when unauthenticated, wrong credentials rejected, and no unexpected console/page errors on desktop, mobile or tablet flows (expected 401 network responses only).

## Deployment hardening checklist (required before public launch)

1. Replace the development admin password and database password; rotate `SAGRAM_JWT_SECRET` to a random 32+ byte value (`openssl rand -hex 32`).
2. Set `SAGRAM_ENVIRONMENT=production` (disables `/api/docs` and enables HSTS), `SAGRAM_COOKIE_SECURE=true`, and `SAGRAM_CORS_ORIGINS`/`NEXT_PUBLIC_SITE_URL` to the real HTTPS domain.
3. Terminate TLS at a reverse proxy/load balancer and forward only HTTPS to the frontend; do not expose the backend or database directly.
4. Choose a strong, unique `POSTGRES_PASSWORD`; keep the `pgdata` volume backed up.
5. Update default SMTP-free workflow if email notifications are added later; none exist today.
6. For multiple backend replicas, move rate limiting to a shared store (e.g., Redis) — the current limiter is per-process in-memory.
7. Consider adding CSP headers tailored to the deployed analytics/tag policy (none are loaded today, so a strict CSP can be added easily).
8. Run `npm audit --omit=dev`, `pip-audit -r backend/requirements.txt`, and container image scanning in CI on a schedule.
9. Review `uploads` directory permissions/backups and the admin user list periodically; remove ex-employees promptly (set `is_active=false`).
10. Put the admin area behind additional network restriction or SSO if the deployment policy requires it.

## Known limitations / accepted risks

- JWT revocation is stateless: logging out clears the cookie client-side, but a copied token remains valid until expiry unless the admin is deactivated. Token lifetime is configurable (12 h default).
- In-memory rate limiting resets on backend restart and does not coordinate across replicas.
- No CAPTCHA on the enquiry form; honeypot + rate limit + duplicate protection are the bot mitigations. A CAPTCHA or proof-of-work service can be added if spam appears.
- Admin panel exposes enquiry PII (phone/email/message) to authenticated admins only; access control is single-role (no granular roles). Keep admin credentials secure.
- No Content-Security-Policy header is set yet (other headers are).
- No external security audit has been performed.
