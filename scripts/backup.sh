#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
if [[ ! -f .env ]]; then
  echo "Missing .env. Create it with python scripts/create_env.py first." >&2
  exit 1
fi
set -a
# shellcheck disable=SC1091
source .env
set +a
if [[ "${DATABASE_URL:-}" != sqlite:* || -n "${AUTH_DATABASE_URL:-}" ]]; then
  echo "This helper backs up the default SQLite databases only. Use pg_dump/provider snapshots for PostgreSQL." >&2
  exit 1
fi
mkdir -p backups
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"

if ! docker compose ps --status running --services | grep -qx api; then
  echo "The API service must be running. Start it with docker compose up -d." >&2
  exit 1
fi

# SQLite's online backup API creates consistent snapshots even while WAL mode is active.
docker compose exec -T api python - "$STAMP" <<'PY'
import sqlite3, sys
stamp = sys.argv[1]
source = sqlite3.connect('/data/assessment.db')
target = sqlite3.connect(f'/backups/assessment-{stamp}.sqlite')
source.backup(target)
target.close(); source.close()
PY

docker compose exec -T web node --input-type=module - "$STAMP" <<'JS'
import Database from 'better-sqlite3';
const stamp = process.argv[2];
const db = new Database('/data/auth.sqlite', { readonly: true });
await db.backup(`/backups/auth-${stamp}.sqlite`);
db.close();
JS

echo "Database backups created under $ROOT/backups (UTC stamp: $STAMP)."
