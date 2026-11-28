#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [[ ! -f .env ]]; then
  echo "Missing .env. Copy .env.example and set production secrets and URLs first." >&2
  exit 1
fi

# Load the same Compose variables used by Docker Compose so the health check
# follows HTTP_PORT instead of silently assuming the local default.
set -a
# shellcheck disable=SC1091
source .env
set +a

if [[ "${1:-}" == "--pull" ]]; then
  git pull --ff-only
fi

docker compose config --quiet
docker compose up -d --build

echo "Waiting for services..."
for _ in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:${HTTP_PORT:-8080}/healthz" >/dev/null; then
    echo "Deployment is responding on port ${HTTP_PORT:-8080}."
    docker compose ps
    exit 0
  fi
  sleep 2
done

echo "Health check did not pass. Review: docker compose logs --tail=200" >&2
exit 1
