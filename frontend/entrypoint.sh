#!/bin/sh
set -eu
# Authentication tables are migrated by frontend/src/instrumentation.ts on startup.
exec node server.js
