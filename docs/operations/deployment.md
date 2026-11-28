# Manual deployment guide

## Supported primary target

Ubuntu Linux host or VM with Docker Engine and Docker Compose v2. The provided assignment target is an AWS instance at `<SERVER_IP>`. The same Docker Compose stack can run on a DigitalOcean Droplet or another compatible VM.

SSH access, username and key material must be provided by the organisation. Do not guess credentials or place private keys in the repository.

## Host preparation

Install Docker Engine and the Compose plugin using the host vendor's official instructions. Create a deployment account with permissions to run Compose and manage the project directory. Prefer a dedicated non-root user in the `docker` group only where the organisation accepts the Docker daemon privilege model.

## Deploy

1. Clone the repo on the host.
2. Run `python3 scripts/create_env.py`.
3. Set production secrets and URLs in `.env`.
4. For initial IP-based HTTP access use `HTTP_PORT=80`, `BETTER_AUTH_URL=http://<SERVER_IP>`, `BETTER_AUTH_TRUSTED_ORIGINS=http://<SERVER_IP>`.
5. Restrict SSH port 22 to authorised IP ranges. Allow 80/443 only as required. Do not publish 8000 or database ports.
6. Run `docker compose up -d --build`.
7. Confirm `docker compose ps` reports healthy services and `curl http://127.0.0.1/healthz` returns `ok`.
8. Test new user registration, login, an assessment submission, persisted result retrieval and restart persistence.

Use `bash scripts/deploy-manual.sh` for a repeatable build/start/health-check command.

## Update

```bash
git pull --ff-only
docker compose up -d --build
```

Back up both database volumes before updates that include migrations. Review `docker compose logs` after deployment.

## Environment values

- `BETTER_AUTH_SECRET`: unique random secret at least 32 characters.
- `BETTER_AUTH_URL`: exact public origin users open.
- `BETTER_AUTH_TRUSTED_ORIGINS`: comma-separated browser origins.
- `INTERNAL_API_KEY`: separate random key used only by Next.js and FastAPI.
- `HTTP_PORT`: 80 for an IP/domain host, 8080 for local testing.
- `DATABASE_URL`: SQLite path or PostgreSQL URL for assessment data.
- `AUTH_DATABASE_URL`: optional PostgreSQL URL for Better Auth; leave blank for local SQLite.

Never commit `.env`, database files, backup files or SSH keys.

## TLS and domain

The default Nginx config is HTTP-only. Before real use, configure a domain, DNS A record, certificate provisioning and a TLS server block. See `infrastructure/nginx/tls/README.md`. Then set `BETTER_AUTH_URL` to the HTTPS origin and add the same origin to trusted origins. Secure cookies are enabled based on the configured HTTPS base URL.

## Health and logs

- Nginx: `/healthz`
- Next.js: `/api/health`
- FastAPI: `/api/health` (private network)
- `docker compose logs -f web api nginx`

## Backups

Run `bash scripts/backup.sh` while services are running. It uses SQLite online backups for both database files. Store copies off-host and test restore procedures. For PostgreSQL, use the provider's supported `pg_dump`/snapshot mechanism rather than this SQLite-specific script.
