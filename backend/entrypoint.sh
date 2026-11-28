#!/bin/sh
set -eu
alembic upgrade head
LOG_LEVEL="info"
if [ "${ENVIRONMENT:-development}" = "production" ]; then
  LOG_LEVEL="warning"
fi
exec uvicorn app.main:app \
  --host 0.0.0.0 \
  --port 8000 \
  --workers 1 \
  --limit-concurrency 64 \
  --backlog 128 \
  --log-level "$LOG_LEVEL" \
  --proxy-headers \
  --forwarded-allow-ips '*'
