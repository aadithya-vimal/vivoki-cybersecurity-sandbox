# Test strategy

Backend unit, scenario-integrity and API ownership/validation tests are in `backend/tests/`. Run them with `cd backend && pytest -q` after installing backend requirements.

Frontend quality checks live in `frontend/package.json`: `npm run typecheck`, `npm run lint` and `npm run build`. The README contains a manual full-journey smoke test for the Docker stack.
