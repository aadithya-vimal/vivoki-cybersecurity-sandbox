# Vivoki Cybersecurity & Compliance Sandbox

A modular, full-stack assessment environment for practical cybersecurity and compliance skills. Candidates work through six fictional operational scenarios, inspect evidence, classify findings, make decisions, communicate with stakeholders and receive a transparent skills report.

> **Project status:** runnable implementation with all six seeded scenario packages, authentication, persistence, evaluator documentation and container deployment included. It is a production-oriented assessment prototype, not a certified training product or a substitute for a formal security/compliance programme. Complete the deployment hardening checklist before exposing it to the public internet or processing real personal data.

---

## Contents

- [What the platform does](#what-the-platform-does)
- [Six assessment scenarios](#six-assessment-scenarios)
- [Assessment experience](#assessment-experience)
- [Competency model and scoring](#competency-model-and-scoring)
- [Technology stack](#technology-stack)
- [Repository architecture](#repository-architecture)
- [Run locally with Docker](#run-locally-with-docker)
- [Run without Docker](#run-without-docker)
- [Authentication and persistence](#authentication-and-persistence)
- [API overview](#api-overview)
- [Scenario authoring](#scenario-authoring)
- [Assets and branding](#assets-and-branding)
- [Testing and quality checks](#testing-and-quality-checks)
- [Operations and deployment](#operations-and-deployment)
- [Low-memory AWS deployment guide](docs/operations/aws-low-memory-deployment.md)
- [Optional PostgreSQL and Supabase](#optional-postgresql-and-supabase)
- [Optional Vercel preview](#optional-vercel-preview)
- [Security notes and production checklist](#security-notes-and-production-checklist)
- [Evaluator reading guide](#evaluator-reading-guide)
- [Development philosophy](#development-philosophy)

## What the platform does

The application simulates the work of a cybersecurity and compliance professional. It is intentionally designed as a professional workspace rather than a conventional multiple-choice quiz.

Each scenario uses the same candidate journey:

1. **Read the incident or assurance briefing.** Understand role, scope, objectives and known constraints.
2. **Inspect the Evidence Vault.** Examine fictional policies, logs, alerts, registers and other evidence records.
3. **Use the Interactive Triage Workspace.** Classify findings, prioritise risks and choose proportionate actions.
4. **Use the Stakeholder Inbox.** Review incoming communications and compose a reasoned response.
5. **Submit the assessment.** The server evaluates saved decisions against the scenario's rubric and persists the result.
6. **Review the Assessment Summary.** See the three individual competency scores, weighted overall score, strengths, development areas, task-level feedback and recommendations.

User accounts and sessions are handled by Better Auth. The assessment API is a separate FastAPI application. A same-origin Next.js route bridge verifies the user's Better Auth session before forwarding requests to FastAPI over the private Docker network.

All scenario material is fictional. The assessment does not scan, connect to or change real systems.

## Six assessment scenarios

The scenario catalogue uses the six functions of NIST Cybersecurity Framework 2.0 as an organising model. These functions are interconnected and continuous; the catalogue is not intended to imply that cybersecurity work follows a strict linear sequence. Reference: [NIST CSF 2.0](https://doi.org/10.6028/NIST.CSWP.29).

| Function | Scenario package | Assessment focus |
|---|---|---|
| GOVERN | `governance-risk-compliance` | Control ownership, audit evidence, risk treatment, supplier assurance and governance reporting |
| IDENTIFY | `asset-exposure-assessment` | Asset inventory, data classification, ownership, exposure and third-party dependencies |
| PROTECT | `identity-security-controls` | Identity events, access reviews, MFA exceptions, privileged roles and least privilege |
| DETECT | `threat-detection-analysis` | Alert validation, baseline comparison, endpoint telemetry and event correlation |
| RESPOND | `incident-response-coordination` | Incident scope, containment, evidence preservation, escalation and communication |
| RECOVER | `recovery-business-continuity` | Backup evidence, restore testing, business impact, recovery gates and continuity decisions |

Each assessment is playable in the same application and uses a separate scenario directory. The current release includes one complete 100-point assessment package for each function, with five tasks, evidence records and stakeholder messages per scenario.

## Assessment experience

The four required workspaces are shared across every assessment:

- **Evidence Vault:** structured evidence catalogue, source metadata and a readable document view.
- **Interactive Triage Workspace:** finding classifications and response decision tasks.
- **Stakeholder Inbox:** incoming messages and a written-response activity.
- **Assessment Summary:** individual and weighted scores, result band, strengths, weaknesses, recommendations and task feedback.

The task rail shows progress and lets a candidate revisit tasks before submitting. Answer changes are recorded as assessment actions (with 1500ms autosave debouncing on written responses); evidence views, message views, and session integrity events (tab switches, focus changes, clipboard actions) are also tracked. Before final submission, a confirmation modal warns if any tasks remain incomplete. Candidates can manage their profile, security preferences, and workspace settings at `/settings`. The backend prevents changes after submission and checks that the attempt belongs to the signed-in user.

## Competency model and scoring

All six assessments use the same competency definitions and weights:

| Competency | Weight | Evaluates |
|---|---:|---|
| Evidence Analysis & Validation | 30% | Correlation of source records, evidence selection, factual conclusions and treatment of uncertainty |
| Security Risk Assessment & Triage | 40% | Severity classification, prioritisation, impact analysis and proportionate response decisions |
| Compliance & Stakeholder Communication | 30% | Policy application, escalation judgement, accountable next steps and clear stakeholder communication |

Each scenario allocates exactly 100 task points: 30 evidence points, 40 risk points and 30 communication points. The overall score is the weighted sum of each competency's normalised percentage.

### Scoring mechanics

- **Single choice:** exact match against the server-side answer key; full or zero credit.
- **Multi-select:** F1 partial credit based on selected versus expected options. This penalises both omitted correct choices and extra incorrect choices.
- **Classification:** points are allocated proportionally for each correctly classified item.
- **Written response:** each configured rubric criterion earns its configured points when at least one listed keyword or phrase is present.

Written-response keyword matching is deliberately transparent but is only a heuristic. It does not understand meaning, context or paraphrase. Written responses are flagged for human review, and evaluators should inspect them before making any high-stakes decision. No AI service is used as the sole scoring mechanism.

The exact answer keys, rationales and rubric criteria are removed from candidate-facing scenario API responses. They remain server-side in the scenario packages and are only revealed in the submitted result report where task-level feedback is appropriate.

See [`docs/assessment/scoring-rubric.md`](docs/assessment/scoring-rubric.md) and the in-app **Evaluator Guide** for the full scoring explanation.

## Technology stack

| Layer | Technology | Role |
|---|---|---|
| Frontend | Next.js 16, React 19, TypeScript | Candidate application, routing and server-side API bridge |
| Styling | Tailwind CSS 4 plus application CSS | Design tokens and custom component styling |
| Authentication | Better Auth | Email/password registration, login, sessions and cookie handling |
| Auth database | Better Auth built-in SQLite/Kysely adapter by default; `pg` pool optional | User, account, session and verification records |
| Backend | Python 3.12, FastAPI, Pydantic | Structured REST API and request validation |
| ORM | SQLAlchemy 2 | Assessment persistence |
| Migrations | Alembic | Versioned assessment schema migrations |
| Database | SQLite by default; PostgreSQL supported | Attempts, action history and results |
| Optional object storage | Supabase Storage | User-uploaded evidence attachments when configured |
| Graphics | Recharts, React Flow, SVG | Charts, workflow map and data-driven graphics |
| Motion | Motion for React | Subtle transitions and interaction feedback |
| Icons | Lucide React | Consistent vector icons |
| Containers | Docker, Docker Compose | Reproducible local and server runtime |
| Reverse proxy | Nginx | Single public entry point and request forwarding |
| Quality | Pytest, ESLint, TypeScript | Backend tests and frontend static checks |
| Source control | Git and GitHub | Repository history and collaboration |

The implementation does not include a GitHub Actions workflow. Builds and deployments are run manually with Docker Compose, as requested. The job description's AI-assisted engineering expectation is addressed through the documented development/review workflow; generated code must still be reviewed, tested and understood by the developer.

## Repository architecture

```text
vivoki-cybersecurity-sandbox/
├── frontend/                 # Next.js application
│   └── src/
│       ├── app/              # Routes, layouts and BFF endpoints
│       ├── components/       # Shared UI, layout and data graphics
│       ├── features/         # Assessment, evidence, triage, inbox and results modules
│       ├── lib/              # Auth client, API client and utilities
│       └── instrumentation.ts# Better Auth schema initialisation
├── backend/                  # FastAPI modular monolith
│   ├── app/
│   │   ├── api/              # Routes and auth dependencies
│   │   ├── core/             # Settings and internal service security
│   │   ├── database/         # SQLAlchemy base, session and models
│   │   ├── integrations/     # Low-level storage adapters
│   │   └── modules/          # Assessments, scenarios, evidence, triage, messaging, scoring
│   ├── migrations/           # Alembic migrations
│   └── tests/                # Backend unit and API tests
├── scenarios/                # Version-controlled assessment content
│   ├── governance-risk-compliance/
│   ├── asset-exposure-assessment/
│   ├── identity-security-controls/
│   ├── threat-detection-analysis/
│   ├── incident-response-coordination/
│   ├── recovery-business-continuity/
│   └── shared/               # Shared scenario-authoring guidance
├── shared/                   # Cross-application competency/contracts
├── assets/                   # Branding, icons, fonts guidance and diagrams
├── infrastructure/           # Nginx and deployment configuration
├── docs/                     # Architecture, scoring, API and operations docs
├── scripts/                  # Local setup, manual deployment and backups
├── tests/                    # Cross-module scenario validation
├── docker-compose.yml
├── .env.example
└── README.md
```

This is a **modular monolith**, not a microservice fleet. Each major domain has a clear boundary, but the platform is deployed as one Next.js service and one FastAPI service. Scenario content is externalised from code so a new assessment can be authored without rewriting the assessment runner.

## Run locally with Docker

### Prerequisites

- Docker Desktop or Docker Engine with the Compose v2 plugin.
- Git (optional if you downloaded the ZIP).
- A modern browser.

### 1. Create local secrets

From the repository root:

```bash
python scripts/create_env.py
```

This creates a private `.env` from `.env.example` and generates separate random secrets. The script refuses to overwrite an existing `.env`.

### 2. Start the stack

```bash
docker compose up --build -d
```

The first build downloads runtime packages and may take longer than subsequent starts.

### 3. Open the application

- Application: <http://localhost:8080>
- Health check: <http://localhost:8080/healthz>

Register an account using the sign-up screen. Email verification is not required in the local demo configuration. After signing in, open **Assessments** and launch any of the six scenarios.

### Useful Docker commands

```bash
docker compose ps
docker compose logs -f web
docker compose logs -f api
docker compose logs -f nginx
docker compose restart web api
docker compose down
```

To remove all local data as well as containers (destructive):

```bash
docker compose down -v
```

Do not use `down -v` if you want to keep registered users, attempts or assessment results.

## Run without Docker

Docker Compose is the recommended one-command experience. A manual development setup is also included.

Prerequisites: Node.js 22+, npm, Python 3.12+.

```bash
python scripts/create_env.py
bash scripts/dev.sh
```

`scripts/dev.sh` creates a local Python virtual environment, installs backend requirements, applies Alembic migrations, starts FastAPI on `127.0.0.1:8000`, installs frontend dependencies and starts Next.js on port 3000.

For a manual split-terminal workflow, export the root environment first in each terminal so the two services share the same internal API secret:

**Terminal A — backend**

```bash
set -a; source .env; set +a
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Terminal B — frontend**

```bash
set -a; source .env; set +a
cd frontend
npm install
npm run dev
```

When running without Docker, set the frontend's `API_INTERNAL_URL=http://127.0.0.1:8000`, `BETTER_AUTH_URL=http://localhost:3000` and `BETTER_AUTH_TRUSTED_ORIGINS=http://localhost:3000`. Better Auth creates its local SQLite file under `frontend/data/` by default. FastAPI's default local SQLite database is under `backend/data/`.

## Authentication and persistence

### Better Auth

- Email/password registration and sign-in.
- Password length is at least 10 characters (max 128).
- Better Auth manages password hashing, session lifecycle and secure cookie defaults.
- The Next.js auth route is `/api/auth/[...all]`.
- `frontend/src/proxy.ts` performs an early session-cookie presence check for protected pages; the application shell validates the actual session and the API bridge always calls `auth.api.getSession` before forwarding a protected request.
- Better Auth schema migrations run through Next.js Node instrumentation using Better Auth's built-in Kysely migration helper.

### Two local SQLite stores

There are two local database files by design:

1. `auth.sqlite` is owned by Better Auth and stores accounts and sessions.
2. `assessment.db` is owned by SQLAlchemy/Alembic and stores attempts, action history and results.

Separating these files avoids two different schema migration systems competing over the same tables. Docker stores them in separate named volumes (`auth-data` and `assessment-data`).

### Assessment persistence

- `assessment_attempts`: owner, scenario, status, start/submission timestamps and persisted result JSON.
- `assessment_actions`: append-only action history, including task answers, evidence views, message views and task/workspace navigation.
- `audit_events`: session integrity telemetry (`tab_switch`, `window_blur`, `window_focus`, `clipboard_copy`, `clipboard_paste`) scoped per attempt.
- `user_profiles`: candidate display preferences, organisation/role metadata, and workspace settings.
- Answers are reconstructed from the latest `answer_saved` action for each task.
- Every attempt is scoped to the authenticated Better Auth user ID.

The SQLite files are persistent across container restarts. A persistent volume is not itself a backup: use `scripts/backup.sh` and copy backups to a separate secure location.

## API overview

FastAPI exposes OpenAPI at `/api-docs` inside the API service. The API is not published directly to the host. Candidate requests pass through the Next.js same-origin route at `/api/bridge/*`.

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/health` | GET | API health check |
| `/api/assessments` | GET | Authenticated scenario catalogue |
| `/api/assessments/{slug}` | GET | Candidate-safe scenario detail |
| `/api/attempts` | GET | Signed-in user's recent attempts |
| `/api/attempts` | POST | Start a new attempt |
| `/api/attempts/{id}` | GET | Resume an owned attempt and load its state |
| `/api/attempts/{id}/actions` | POST | Record validated answer or interaction event |
| `/api/attempts/{id}/audit` | POST / GET | Record or list session integrity audit events for an attempt |
| `/api/attempts/{id}/submit` | POST | Score and complete an attempt |
| `/api/results/{id}` | GET | Read an owned completed result |
| `/api/dashboard` | GET | User dashboard metrics and recent history |
| `/api/users/profile` | GET / PATCH | Read or update signed-in user profile and preferences |
| `/api/assets` | POST | Upload a supported evidence attachment (10 MB max) |

The bridge adds two server-only headers: `X-Internal-Api-Key` and `X-Authenticated-User-Id`. FastAPI rejects direct requests without both. The backend port is `expose`d to the private Compose network, not published to the public host.

## Scenario authoring

Every assessment package is a directory under `scenarios/`:

```text
scenarios/<scenario-slug>/
├── scenario.json          # Metadata, objectives, tasks and answer keys
├── briefing.md            # Long-form candidate briefing (optional reference)
├── evidence/              # Evidence Vault source records
├── media/                 # Scenario-specific images or diagrams
├── tasks/                 # Optional authoring notes for complex tasks
└── README.md              # Scenario author guide
```

The runtime manifest currently stores task definitions in `scenario.json` and evidence metadata there; the referenced evidence file contents live in `evidence/`. `public_scenario()` strips `answerKey`, `criteria` and `rationale` from candidate-facing task objects. Keep all expected answers and rubric criteria server-side.

Scenario authoring rules:

1. Use fictional organisations, people, domains, IP addresses and data.
2. State the candidate role, scope, known facts and objectives.
3. Each assessment must use the same three skill IDs: `evidence`, `risk`, `communication`.
4. Allocate 30 points to evidence, 40 to risk and 30 to communication (100 total).
5. Every task must identify its workspace, task type, maximum points, prompt, guidance and evidence references.
6. Every answer key must have a rationale that explains the expected decision.
7. Written task criteria must have clear labels, point values and example matching terms. Avoid ambiguous or duplicative terms.
8. Keep public candidate content separate from evaluator-only scoring configuration when extending the loader.
9. Add tests for score distribution, valid references and public-answer redaction.

A helper to regenerate the initial scenario packages is kept in `scripts/generate_scenarios.py`; use it only as an authoring reference. Edit the scenario files directly for normal work.

## Assets and branding

- `assets/branding/`: source logo and favicon SVGs.
- `assets/icons/`: icon and custom pictogram notes.
- `assets/fonts/`: font licensing and self-hosting notes (no font binaries are bundled).
- `assets/diagrams/`: Mermaid architecture and lifecycle diagrams.
- `assets/reference/`: rights-cleared product references and screenshot notes.
- `frontend/public/brand/`: files served by the Next.js app (`mark.svg`, `favicon.svg`).
- `frontend/public/assets/`: additional static assets.

The current mark and favicon are lightweight, generic SVGs intended as replaceable placeholders. The UI requests Google Sans Flex from Google Fonts and falls back to system sans-serif; Geist Mono is used for technical labels. Do not redistribute font files unless the chosen font licence permits it. The name and mark in this repository are not an endorsement by Google or Vivoki.

## Testing and quality checks

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
pytest -q
```

### Frontend

```bash
cd frontend
npm install
npm run typecheck
npm run lint
npm run build
```

### End-to-end smoke test

1. Start the Docker stack.
2. Register a test account.
3. Start each of the six scenarios at least once.
4. Open evidence and messages; confirm the action count increases.
5. Submit one scenario with a fully correct test answer set and confirm 100/100.
6. Submit a partially correct attempt and inspect partial-credit scoring.
7. Refresh an in-progress attempt and confirm answers restore.
8. Sign out and confirm protected pages redirect to login.
9. Confirm one user cannot fetch another user's attempt ID.
10. Restart containers and confirm users and attempts persist.

## Operations and deployment

### Local Docker topology

```text
Browser
  |
  | HTTP :8080 (local) / HTTP :80 (server)
  v
Nginx (public entry point)
  |
  v
Next.js :3000  ---- private network ---->  FastAPI :8000
  |                                          |
  | Better Auth                              | SQLAlchemy / Alembic
  v                                          v
auth.sqlite volume                       assessment.db volume
```

Docker Compose starts the three services: `web`, `api` and `nginx`. Nginx routes all public traffic to Next.js. FastAPI is reachable only from the private application network. Nginx and Docker health checks provide basic availability signals.

### Manual deployment

The assignment provides AWS public IP `<SERVER_IP>`. SSH access is not included in this ZIP because credentials must be provided by the company. Once authorised access is received:

1. Prepare an Ubuntu host with Docker Engine and the Compose v2 plugin.
2. Clone the GitHub repository or transfer the ZIP and extract it.
3. Create `.env` on the server using `python scripts/create_env.py` and set production values.
4. Set `HTTP_PORT=80`, `BETTER_AUTH_URL=http://<SERVER_IP>` and `BETTER_AUTH_TRUSTED_ORIGINS=http://<SERVER_IP>` for initial IP-only HTTP testing.
5. Configure the AWS Security Group to permit inbound TCP 80 from intended users and TCP 22 only from the administrator's trusted source IP. Keep API and database ports private.
6. Run `docker compose up -d --build` or `bash scripts/deploy-manual.sh`.
7. Check `docker compose ps`, health checks and logs.
8. Use HTTPS with a domain and valid certificate before real production use.

Do not set `BETTER_AUTH_URL` to a hostname users do not actually visit. It must match the browser-facing origin. For TLS deployment set it to the `https://` origin and include that same origin in `BETTER_AUTH_TRUSTED_ORIGINS`.

### DigitalOcean / Ubuntu

The same Docker Compose deployment works on a DigitalOcean Droplet or another Ubuntu VM. The application itself does not depend on AWS-specific APIs. Configure the host firewall and cloud firewall consistently, and keep persistent Docker volumes on reliable storage.

### Nginx and HTTPS

The included Nginx config provides an HTTP reverse proxy suitable for localhost or initial IP-based testing. A TLS example and the required certificate procedure are documented in `infrastructure/nginx/tls/README.md`. A trusted public certificate usually requires a domain name and a certificate authority validation workflow. Do not send credentials over plain HTTP in a production environment.

### Backups

```bash
bash scripts/backup.sh
```

This uses SQLite's online backup APIs to create consistent snapshots of the auth and assessment databases under `backups/`. The folder is ignored by Git. Copy backups to encrypted off-host storage and test restoration regularly. See `scripts/restore-backup.md`.

## Optional PostgreSQL and Supabase

The default experience is local SQLite and does not require a separate database instance.

For a hosted multi-user deployment, the backend also supports PostgreSQL through SQLAlchemy + `psycopg`. Set `DATABASE_URL` to a SQLAlchemy URL such as `postgresql+psycopg://...`; Alembic applies the schema to that database. Better Auth separately supports PostgreSQL through `AUTH_DATABASE_URL` using the `pg` pool. These can point at a Supabase Postgres connection string if desired.

The backend storage adapter uses local persistent storage by default. If both `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are configured, uploaded attachments are sent to the configured Supabase Storage bucket. Keep the service role key server-side only; never prefix it with `NEXT_PUBLIC_` or expose it to a client component.

## Optional Vercel preview

`frontend/vercel.json` records the Next.js framework configuration for a frontend preview. The complete app is not a single Vercel-only deployment: FastAPI must remain available at a trusted HTTPS endpoint, and the Next.js bridge needs `API_INTERNAL_URL` and `INTERNAL_API_KEY` set as server-only environment variables.

Do not use Better Auth's local SQLite file on an ephemeral serverless filesystem for a persistent deployment. For Vercel, configure `AUTH_DATABASE_URL` and the backend `DATABASE_URL` to persistent PostgreSQL (for example, Supabase Postgres) and set the correct `BETTER_AUTH_URL` and trusted origins. Keep the backend private or protected by the internal service key and network controls. The default Docker deployment remains the primary supported run mode.

## Security notes and production checklist

Before a real public deployment:

- Replace both generated development secrets and store them in a secure secret manager.
- Use HTTPS and secure cookies; set the correct public `BETTER_AUTH_URL`.
- Restrict SSH to trusted source IPs and keep FastAPI/Postgres private.
- Configure host and AWS/DO firewall rules; expose only 80/443 (and restricted SSH).
- Review registration policy (open self-registration may not be appropriate for an employer assessment; consider invitation or organisation allow-listing).
- Add verified email / outbound email delivery if required by the organisation.
- Add rate limiting at the reverse proxy and verify Better Auth rate-limit persistence appropriate to deployment scale.
- Add database backup retention, off-host encrypted backups and a tested restore runbook.
- Add monitoring, log retention, alerting and disk-space monitoring.
- Review uploaded files, malware scanning and retention policy before accepting untrusted evidence uploads in production.
- Decide retention/deletion policies for accounts, actions and assessment results.
- Add independent security review, dependency scanning and end-to-end browser tests.
- Ensure the scenario answer keys and evaluator-only data are never deployed as frontend static assets.
- Obtain approval for any real company or customer data; the included examples are fictional.

## Evaluator reading guide

The in-app **Evaluator Guide** is available from the application navigation at `/documentation`. It covers:

- The assessment philosophy and candidate workflow.
- Six scenario descriptions.
- The three competency definitions and weights.
- Task scoring mechanics and written-response limitations.
- The modular monolith architecture and data flow.

For deeper technical review, read:

1. `docs/architecture/architecture.md`
2. `docs/assessment/scoring-rubric.md`
3. `docs/assessment/scenario-catalogue.md`
4. `docs/database/schema.md`
5. `docs/api/api-reference.md`
6. `docs/operations/deployment.md`
7. `docs/requirements-matrix.md`

## Development philosophy

The product is designed around four principles:

1. **Assess judgement, not recall.** Scenarios ask candidates to inspect evidence, make contextual decisions and communicate the rationale.
2. **Keep evaluation explainable.** The default scoring path is deterministic, rubric-driven and inspectable by a human evaluator.
3. **Separate content from code.** Scenario data is version-controlled and externalised from the common assessment runner.
4. **Prefer a modular monolith.** Keep boundaries clean and tests local to their modules; avoid the operational cost of microservices for this scope.

The UI follows a restrained, premium operations aesthetic: deep black and graphite surfaces, minimal metallic borders, restrained teal/cyan accents, generous spacing, Google Sans Flex typography with system fallback and subtle purposeful motion. The aim is a professional security workspace, not a science-fiction HUD.
