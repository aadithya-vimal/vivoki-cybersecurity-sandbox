#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [[ ! -f "$ROOT/.env" ]]; then
  echo "Missing .env. Run: python scripts/create_env.py" >&2
  exit 1
fi
set -a
# shellcheck disable=SC1091
source "$ROOT/.env"
set +a
# The example environment is tuned for Docker Compose (port 8080 and /data paths).
# Adapt only those defaults for the local split-process development mode.
if [[ "${BETTER_AUTH_URL:-}" == "http://localhost:8080" ]]; then export BETTER_AUTH_URL="http://localhost:3000"; fi
if [[ "${BETTER_AUTH_TRUSTED_ORIGINS:-}" == "http://localhost:8080" ]]; then export BETTER_AUTH_TRUSTED_ORIGINS="http://localhost:3000"; fi
export API_INTERNAL_URL="${API_INTERNAL_URL:-http://127.0.0.1:8000}"
if [[ "${DATABASE_URL:-}" == "sqlite:////data/assessment.db" || -z "${DATABASE_URL:-}" ]]; then export DATABASE_URL="sqlite:///./data/assessment.db"; fi
export AUTH_DB_PATH="${AUTH_DB_PATH:-$ROOT/frontend/data/auth.sqlite}"

if [[ ! -d "$ROOT/.venv" ]]; then
  python3 -m venv "$ROOT/.venv"
fi
"$ROOT/.venv/bin/pip" install -r "$ROOT/backend/requirements.txt"
(
  cd "$ROOT/backend"
  mkdir -p data
  "$ROOT/.venv/bin/alembic" upgrade head
  exec "$ROOT/.venv/bin/uvicorn" app.main:app --reload --host 127.0.0.1 --port 8000
) &
API_PID=$!
(
  cd "$ROOT/frontend"
  npm install
  npm run dev
) &
WEB_PID=$!
cleanup() { kill "$API_PID" "$WEB_PID" 2>/dev/null || true; }
trap cleanup EXIT INT TERM
wait
