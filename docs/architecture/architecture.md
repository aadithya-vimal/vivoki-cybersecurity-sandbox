# Architecture

## Architectural style

The project is a modular monolith in a conventional monorepo. There are two independently runnable application processes (Next.js and FastAPI), plus a reverse proxy. Domain modules are kept separate inside FastAPI and the frontend. Scenario content is stored separately from both applications.

This is intentionally not a microservice architecture. A single assessment attempt crosses several domains, and the current scale does not justify distributed service discovery, message brokers or independent service deployment pipelines.

## Context diagram

```mermaid
flowchart LR
  C[Candidate / Evaluator] -->|Browser HTTPS| N[Nginx reverse proxy]
  N --> W[Next.js frontend]
  W -->|Better Auth session validation| A[Better Auth]
  W -->|Private BFF request + service identity| F[FastAPI]
  F --> D[(SQLite / PostgreSQL)]
  F --> S[Scenario packages]
  F --> O[Local uploads / optional Supabase Storage]
  A --> AD[(Auth SQLite / optional PostgreSQL)]
```

## Runtime boundaries

### Frontend (`frontend/`)

- Owns presentation, candidate navigation, form state and client-side interaction.
- Owns Better Auth configuration and session cookies.
- Exposes `/api/auth/*` for Better Auth.
- Exposes `/api/bridge/*` as a same-origin backend-for-frontend (BFF).
- Validates the current session server-side before each bridge request.
- Adds the internal service key and authenticated user ID to the request sent to FastAPI.
- Never sends the internal API key to browser code.

### Backend (`backend/`)

- Owns assessment domain rules and persistence.
- Does not accept browser identity claims directly.
- Requires both the shared internal API key and the authenticated user ID supplied by the trusted Next.js bridge.
- Validates requested tasks, evidence and message IDs against the active scenario.
- Stores action history and completed result payloads.
- Keeps answer keys and evaluator-only rubrics out of candidate scenario responses.

### Scenario packages (`scenarios/`)

- Own the scenario briefing, evidence references, message content, task definitions and scoring keys.
- Are loaded by the backend at runtime.
- Are not served directly from the Next.js `public/` directory.
- Use stable slugs and IDs so attempts remain associated with the package version used when created.

### Assets (`assets/`, `frontend/public/`)

- `assets/` is the source-of-truth location for identity assets and documentation diagrams.
- `frontend/public/` contains only files intended to be served publicly by Next.js.
- Scenario-specific evidence/media stays inside its scenario package.

## Authentication and service identity

1. Better Auth authenticates the browser user and manages the session.
2. Protected pages receive an early cookie-presence check through Next.js `proxy.ts`.
3. The application shell validates the session through Better Auth's client session endpoint.
4. Every protected API bridge request calls `auth.api.getSession` using the request headers. A missing or invalid session returns HTTP 401.
5. The bridge forwards to FastAPI over the private Compose network and sends `X-Internal-Api-Key` and `X-Authenticated-User-Id`.
6. FastAPI validates the service key with constant-time comparison and requires a user ID. Each attempt query is scoped to that user.

The page proxy is a user-experience layer, not the security boundary. The server-side session validation in the BFF and backend ownership checks are the security controls.

## Database boundaries

There are two independent logical database owners:

- Better Auth owns `auth.sqlite` by default. Its built-in Kysely adapter and migration helper create/upgrade auth tables.
- SQLAlchemy owns `assessment.db`. Alembic manages assessment schema migrations.

The two files live in separate named volumes. This prevents a Better Auth migration and an Alembic migration from attempting to manage the same schema. PostgreSQL URLs are supported as an alternative for hosted environments.

## Backend modules

- `api/`: HTTP routes and Pydantic request bodies.
- `core/`: application settings and trusted service identity.
- `database/`: SQLAlchemy models, engine and session lifecycle.
- `modules/scenarios/`: scenario catalogue loading, validation and candidate-safe redaction.
- `modules/scoring/`: pure deterministic rubric evaluation.
- `modules/assessments/`: attempt ownership, answer reconstruction and attempt serialization.
- `modules/evidence/`: evidence reference checks and local/Supabase upload orchestration.
- `modules/triage/`: server-side task-answer validation for each task type.
- `modules/messaging/`: stakeholder message reference validation.
- `integrations/storage.py`: low-level local and optional Supabase object storage adapter.

A future module should be introduced only when it owns a real domain responsibility. Avoid creating generic repositories, factories or service layers that merely forward calls without adding a boundary.

## Frontend feature boundaries

- `app/`: route composition and route-level loading states.
- `features/assessment/`: scenario cards, task runner, navigation and task interactions.
- `features/evidence/`: evidence vault list and reader.
- `features/triage/`: finding classification and response decisions.
- `features/inbox/`: stakeholder message review and written response.
- `features/results/`: competency breakdown and final assessment report.
- `components/auth/`: authentication forms.
- `components/layout/`: shell, navigation and account controls.
- `components/ui/`: reusable visual primitives.
- `components/visuals/`: data-driven charts and topology.
- `lib/`: API, auth client and formatting helpers.

## Request flow: save a candidate answer

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js BFF
  participant BA as Better Auth
  participant F as FastAPI
  participant DB as SQLAlchemy DB
  B->>N: POST /api/bridge/attempts/{id}/actions
  N->>BA: getSession(request headers)
  BA-->>N: Verified user ID
  N->>F: POST /api/attempts/{id}/actions + internal key + user ID
  F->>F: Validate action, task and answer shape
  F->>DB: Insert assessment_actions row
  DB-->>F: Commit
  F-->>N: Saved action ID
  N-->>B: JSON success
```

## Deployment topology

Docker Compose runs:

- `nginx`: public port 80 (or a configurable host port for local development).
- `web`: Next.js on port 3000, private network only.
- `api`: FastAPI on port 8000, private network only.

Persistent data is held in Docker named volumes. Nginx is the only service with a published host port. TLS configuration is an explicit deployment step when a domain/certificate is available.
