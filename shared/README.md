# Shared contracts

This directory contains small, technology-neutral contract files that describe concepts shared between the frontend, backend and scenario authoring process.

Keep this directory intentionally small. Do not duplicate generated TypeScript types or Python models here unless a concrete cross-application need exists. The FastAPI OpenAPI schema remains the authoritative HTTP contract; the competency model is stored here as a readable cross-project reference.
