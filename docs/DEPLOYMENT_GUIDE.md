# Deployment Guide

## 1. Prerequisites

- Docker Engine 24+ with Docker Compose v2, or Node 22 + Python 3.14 + PostgreSQL 16 for native deployment.
- A domain with HTTPS (TLS terminating reverse proxy or managed platform).
- Outbound internet access only during image builds (`pip install`, `npm ci`, base images). At runtime the app itself has no third-party network dependencies.

## 2. Environment configuration

Copy `.env.example` to `.env` and set real values:

| Variable | Purpose | Production guidance |
|---|---|---|
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | Database credentials/service | Unique strong password; DB stays internal |
| `SAGRAM_ENVIRONMENT` | Backend mode | `production` (disables `/api/docs`, `/api/openapi.json`; enables HSTS) |
| `SAGRAM_JWT_SECRET` | Signs admin JWTs | 32+ random bytes (`openssl rand -hex 32`) |
| `SAGRAM_ADMIN_EMAIL` / `SAGRAM_ADMIN_PASSWORD` / `SAGRAM_ADMIN_NAME` | Initial admin (seeded only if email does not exist) | Strong password; change after first login via re-seed with `--reset-admin-password` (see below) |
| `SAGRAM_CORS_ORIGINS` | Allowed browser origins for API/CSRF | `https://your-domain.example` (no trailing slash) |
| `SAGRAM_COOKIE_SECURE` | Secure flag for admin cookie | `true` behind HTTPS |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL, sitemap, OG/JSON-LD | `https://your-domain.example` — passed as build arg, so rebuild frontend after changing it |
| `FRONTEND_PORT` | Host port for frontend container | e.g. `3000` behind reverse proxy |

Additional backend variables (`backend/.env.example`): `SAGRAM_ACCESS_TOKEN_EXPIRE_MINUTES` (720), `SAGRAM_MAX_UPLOAD_BYTES` (5242880), `SAGRAM_RATE_LIMIT_ENABLED` (true), `SAGRAM_ENQUIRY_RATE_LIMIT` (6), `SAGRAM_ENQUIRY_RATE_WINDOW_SECONDS` (600), `SAGRAM_LOGIN_RATE_LIMIT` (10), `SAGRAM_LOGIN_RATE_WINDOW_SECONDS` (900), `SAGRAM_DUPLICATE_WINDOW_SECONDS` (300).

Never commit `.env`; it is in `.gitignore`.

## 3. Docker Compose deployment (recommended)

```bash
cp .env.example .env
# edit .env with strong secrets and your real domain
docker compose up -d --build
docker compose ps
```

Expected: `db`, `backend`, `frontend` all show `(healthy)`.

- Public entrypoint: `http://<host>:${FRONTEND_PORT}` → `/` redirects to `/en`.
- Admin: `https://<domain>/en/admin` (login at `/en/admin/login`).
- Backend and database are not published on host ports; the frontend proxies `/api/*` and `/uploads/*` internally to `backend:8000`.
- Persistent named volumes:
  - `pgdata` → PostgreSQL data (`/var/lib/postgresql/data`)
  - `backend_uploads` → admin-uploaded images (`/app/uploads`)

### Health checks

| Service | Check | Command |
|---|---|---|
| `db` | `pg_isready -U $POSTGRES_USER -d $POSTGRES_DB` | `docker compose exec db pg_isready -U sangram` |
| `backend` | HTTP 200 from `/api/v1/health` (Python urllib) | `docker compose exec backend python -c "import urllib.request;print(urllib.request.urlopen('http://127.0.0.1:8000/api/v1/health').read())"` |
| `frontend` | HTTP 200 from `/en` (Node fetch) | `curl -fsS http://localhost:3000/en >/dev/null && echo ok` |

### Database initialisation, backups and restore

- On first start the backend container runs `python -m scripts.seed` (creates tables if missing; inserts admin only if absent; seeds 3 categories, 4 products with images, and 12 gallery images if the catalogue is empty), then starts uvicorn. The app lifespan also creates tables/auto-seeds when `SAGRAM_AUTO_SEED=true`.
- Backup:

  ```bash
  docker compose exec -T db pg_dump -U sangram -d sangram -Fc > backup-$(date +%F).dump
  ```

- Restore into a fresh volume:

  ```bash
  docker compose up -d db
  docker compose exec -T db pg_restore -U sangram -d sangram --clean --if-exists < backup-YYYY-MM-DD.dump
  docker compose up -d backend frontend
  ```

- Reset the admin password to the value in `.env`:

  ```bash
  docker compose exec backend python -m scripts.seed --reset-admin-password
  ```

### Updating the application

```bash
# after pulling/copying new code
docker compose up -d --build
```

Notes:
- `NEXT_PUBLIC_SITE_URL` is baked into static metadata at build time; rebuild the frontend when it changes.
- Schema changes require explicit migrations (Alembic or SQL); `create_all` only creates missing tables and will not alter existing columns. Take a backup before upgrades.

### Stopping

```bash
docker compose stop        # keep containers and volumes
docker compose down        # remove containers and network, keep named volumes
docker compose down -v     # WARNING: also deletes DB and upload volumes
```

## 4. HTTPS reverse proxy (production)

Terminate TLS in front of the frontend container. Example Nginx snippet:

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.example;
    ssl_certificate     /etc/letsencrypt/live/your-domain.example/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.example/privkey.pem;

    client_max_body_size 6m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
    }
}
server {
    listen 80;
    server_name your-domain.example;
    return 301 https://$host$request_uri;
}
```

Set `SAGRAM_COOKIE_SECURE=true`, `SAGRAM_ENVIRONMENT=production`, `NEXT_PUBLIC_SITE_URL=https://your-domain.example`, and `SAGRAM_CORS_ORIGINS=https://your-domain.example` in `.env`, then `docker compose up -d --build`.

Note on client IPs: the backend's `client_ip()` uses `request.client.host`. Behind a reverse proxy this will be the proxy's address unless uvicorn proxy headers are trusted (`--proxy-headers --forwarded-allow-ips='*'` are enabled in the container CMD) — rate limits then apply per forwarded client when `X-Forwarded-For` is supplied by the proxy. Ensure the proxy sets `X-Forwarded-For` and is the only route to the backend.

## 5. Native (non-Docker) deployment

1. Provision PostgreSQL 16 and create database/user.
2. Backend:
   ```bash
   cd backend
   python3 -m venv .venv
   .venv/bin/pip install -r requirements.txt
   cp .env.example .env   # set SAGRAM_DATABASE_URL and secrets
   .venv/bin/python -m scripts.seed
   .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --proxy-headers --workers 1
   ```
3. Frontend:
   ```bash
   cd frontend
   npm ci
   BACKEND_INTERNAL_URL=http://127.0.0.1:8000 NEXT_PUBLIC_SITE_URL=https://your-domain.example npm run build
   BACKEND_INTERNAL_URL=http://127.0.0.1:8000 NEXT_PUBLIC_SITE_URL=https://your-domain.example npm start
   ```
   Serve the frontend behind TLS and leave port 8000 internal.
4. Process supervision (systemd/pm2/containers) is recommended; with multiple backend workers/processes, rate limiting becomes per-process — see Security Report.

## 6. CI/CD

`.github/workflows/ci.yml` runs on `push` to `main`, pull requests and manual dispatch:

1. **backend-tests** — Python 3.14, PostgreSQL 16 service (`sangram_test`), installs `backend/requirements-dev.txt`, runs `python -m pytest -q` in `backend/`.
2. **frontend-checks** — Node 22, `npm ci`, `npm run lint`, `npm run typecheck`, `npm run build` in `frontend/`.
3. **docker-build** — after the first two pass, validates `docker compose config` and builds backend + frontend images with `docker compose build`.

The workflow uses read-only `GITHUB_TOKEN` permissions and concurrency cancellation for superseded runs. Browser QA (`frontend/scripts/browser-qa.mjs`) is documented as a local/staging check and is not wired into the workflow because it requires running services and a local Chrome path.

## 7. Post-deployment verification checklist

- [ ] `https://<domain>/en` loads with valid TLS; all images load; 3D viewer renders or shows fallback as appropriate.
- [ ] `https://<domain>/api/v1/health` returns `{"status":"ok",...}` (through proxy) and `/api/docs` is disabled in production mode.
- [ ] Submit a real test enquiry via `/en/quote`; confirm reference and appearance in `/en/admin` → Enquiries; delete the test row only if appropriate or mark it closed.
- [ ] Admin login works over HTTPS; cookie is `Secure` + `HttpOnly` (check devtools); wrong password fails; logout works.
- [ ] Upload an image via admin and confirm it appears under `/uploads/...`.
- [ ] `/en/sitemap.xml` and `/en/robots.txt` reference the production domain.
- [ ] `/mr` and `/kn` pages render translated content.
- [ ] Backups scheduled for `pgdata` and `backend_uploads`; admin credentials stored securely; `SAGRAM_JWT_SECRET` rotated from default.
- [ ] Reverse proxy sets `X-Forwarded-For`; optional CDN caching for `/images/*` and `/uploads/*`.
- [ ] Run `npm audit --omit=dev`, `pip-audit -r backend/requirements.txt` and container scanning; set up uptime monitoring for `/api/v1/health` and `/en`.

## 8. Known deployment prerequisites / limitations

- No mail delivery service is integrated; enquiries are visible in the admin dashboard and customers continue via WhatsApp.
- No database migration tool is included; use backups + explicit migrations for schema changes.
- Rate limiting is in-memory per backend process (single worker default).
- The 3D viewer requires WebGL for the interactive canvas; a labelled photo fallback is shown otherwise.
- AI-generated support imagery is absent (two generation attempts timed out); all imagery is real business photography.
- Restoring a backup must include both the PostgreSQL database and the uploads volume for uploaded images to remain consistent.
