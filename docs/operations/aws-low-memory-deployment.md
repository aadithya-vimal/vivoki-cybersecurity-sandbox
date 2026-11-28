# AWS Low-Memory Deployment Guide & Optimisation Report

## 1. Target Host & Coexistence Constraints

This guide targets deploying **Vivoki Cybersecurity & Compliance Sandbox** at `/opt/vivoki-cybersecurity-sandbox` on an Ubuntu 26.04.1 LTS EC2 instance (2 vCPUs, ~908 MiB RAM, 2 GB swap, 8 GB root disk) already running the **EVAI** stack (`/opt/evai/deploy`).

> [!IMPORTANT]
> **EVAI Isolation Guarantee:** Do **not** modify `/opt/evai/deploy`, its Caddy container, its networks, its volumes, or ports `80`/`443`. Vivoki uses Compose project name `vivoki-cybersecurity-sandbox`, its own `application` bridge network, its own named volumes (`auth-data`, `assessment-data`), and binds external HTTP only on `8080` (`http://<SERVER_IP>:8080`). Never run `docker system prune` or `docker compose down -v` globally if EVAI relies on dangling/shared state.

---

## 2. Measured Before / After Footprint

| Metric | Before | After | Delta |
|---|---:|---:|---:|
| `vivoki-cybersecurity-sandbox-api` image | 368 MB | **310 MB** | -58 MB (-15.8%) |
| `vivoki-cybersecurity-sandbox-web` image | 424 MB | **409 MB** | -15 MB (-3.5%) |
| Combined Vivoki custom images | 792 MB | **719 MB** | -73 MB (-9.2%) |
| `nginx:stable-alpine` image | ~48 MB | **~48 MB** | — |
| `api` idle RAM (limit `192m`) | 81.15 MiB | **58.13 MiB** | -23.0 MiB (-28.4%) |
| `web` idle RAM (limit `256m`) | 69.30 MiB | **56.59 MiB** | -12.7 MiB (-18.3%) |
| `nginx` idle RAM (limit `48m`) | 11.12 MiB | **8.50 MiB** | -2.6 MiB (-23.6%) |
| **Combined Vivoki idle RAM** | **161.57 MiB** | **123.22 MiB** | **-38.35 MiB (-23.7%)** |

---

## 3. Storage & RAM Viability Assessment

### Critical Disk-Space Constraint (~728 MB currently free)
Vivoki **cannot** be built on-host within 728 MB of free disk space:
- **Runtime images alone:** `310 MB (api) + 409 MB (web) + 48 MB (nginx)` = **~767 MB** (already exceeds 728 MB).
- **Temporary build space:** `npm install` + `next build` + Python wheel build + BuildKit cache layers require **~1.2 GB–1.8 GB** of temporary disk during builds.
- **Persistent data & logs:** `auth.sqlite`, `assessment.db`, uploaded evidence, and capped JSON logs (`10m × 3` per service) require **~250 MB–500 MB** headroom.

**Recommended minimum EC2 storage:** Expand the EBS root volume from **8 GB to at least 16 GB** (20 GB recommended) before building, or build images off-host and `docker load` them (still requires expanding disk above 728 MB).

### RAM Viability (908 MiB RAM + 2 GB Swap)
- **Runtime:** Combined Vivoki idle RAM is **~123 MiB** with hard container caps totaling **496 MiB** (`192m` + `256m` + `48m`). Coexistence at runtime alongside EVAI is viable with the 2 GB swap active.
- **Build-time:** `next.config.ts` caps `cpus: 1` and `workerThreads: false`, and `frontend/Dockerfile` caps `NODE_OPTIONS="--max-old-space-size=512"`. Building one service at a time (`docker compose build api` then `docker compose build web`) keeps peak build RAM safely within RAM + swap.

---

## 4. Optimisations Implemented

1. **Frontend (`frontend/`):**
   - `next.config.ts`: `experimental.cpus: 1`, `workerThreads: false`, `images.unoptimized: true`, `optimizePackageImports: ["lucide-react", "recharts", "motion"]`.
   - `frontend/Dockerfile`: `NODE_OPTIONS="--max-old-space-size=512"` during build + `rm -rf .next/cache`, and `NODE_OPTIONS="--max-old-space-size=256"` at runtime.
   - `next/dynamic` (`ssr: false`) lazy-loading for `ScoreTrend`, `WellRoundednessRadar`, and `OperationsMap` so `recharts` and `@xyflow/react` are only loaded when needed.
   - Stable `session?.user?.id` effect dependency in `PlatformShell` to avoid redundant profile fetches.
2. **Backend (`backend/`):**
   - Split `requirements.txt` (core SQLite production runtime) from `requirements-dev.txt` (`pytest`, `httpx`, `psycopg[binary]`, `supabase`).
   - Multi-stage `backend/Dockerfile` building wheels in `builder` and copying only runtime packages + app + scenarios into `runtime`.
   - `session.py`: SQLite tuned with `PRAGMA journal_mode=WAL`, `synchronous=NORMAL`, `temp_store=MEMORY`, `cache_size=-4000` (4 MB cap), `busy_timeout=30000`.
   - `entrypoint.sh`: single Uvicorn worker (`--workers 1 --limit-concurrency 64 --backlog 128`) and `--log-level warning` when `ENVIRONMENT=production`.
3. **Docker Compose (`docker-compose.yml` & `.dockerignore`):**
   - Added `mem_limit`, `cpus`, and `json-file` log rotation (`10m × 3`) per service.
   - Expanded `.dockerignore` and `frontend/.dockerignore` to exclude `tests/`, `docs/`, `assets/`, `*.sqlite`, `*.db`, and READMEs from build contexts.

---

## 5. Production Deployment Procedure (On EC2)

```bash
cd /opt/vivoki-cybersecurity-sandbox
cp .env.example .env
# Edit .env: set ENVIRONMENT=production, strong BETTER_AUTH_SECRET, INTERNAL_API_KEY,
# BETTER_AUTH_URL=http://<SERVER_IP>:8080
# BETTER_AUTH_TRUSTED_ORIGINS=http://<SERVER_IP>:8080

# Build one service at a time to minimise peak RAM:
docker compose build api
docker compose build web
docker compose up -d
```

### Health Checks & Backup
- **Health:** `curl -fsS http://127.0.0.1:8080/healthz` and `curl -fsS http://127.0.0.1:8080/api/health`
- **Backup:** Run `./scripts/backup.sh` from `/opt/vivoki-cybersecurity-sandbox` (copies `auth.sqlite` and `assessment.db` to `./backups/`).
- **Safe shutdown (Vivoki only):** `docker compose down` inside `/opt/vivoki-cybersecurity-sandbox` (never run `-v` in production).
