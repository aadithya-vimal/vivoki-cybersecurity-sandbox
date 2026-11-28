# Assignment and job-description coverage matrix

This matrix maps the two provided source documents to the implementation. `Assignment` means directly required by the Cybersecurity & Compliance sandbox brief. `JD` means mentioned in the Full Stack Developer Intern job description. Some JD items are good-to-have rather than mandatory. The user's instruction not to consume GitHub Actions minutes overrides the JD's example workflow preference.

## Assignment requirements

| Source requirement | Implementation |
|---|---|
| Build interactive sandbox for Vivoki Cybersecurity & Compliance | One Next.js + FastAPI application with six scenario modules |
| Follow existing simulations' structure and interaction model | Shared investigation journey; all six modules use same workspace pattern |
| Evidence Vault | Evidence list, metadata and readable evidence record view |
| Interactive Triage Workspace | Classification and decision tasks with server-side validation |
| Stakeholder Inbox | Fictional stakeholder messages and written-response task |
| Assessment Summary | Overall score, three skill scores, strengths, weaknesses and recommendations |
| Assess three predefined skills | Shared competencies: Evidence Analysis & Validation, Security Risk Assessment & Triage, Compliance & Stakeholder Communication |
| Define criteria, track actions/decisions, award points, provide feedback | Scenario rubrics, `assessment_actions` event history and deterministic scoring service |
| Primarily rule-based; AI not sole scorer | Exact, F1, per-item and keyword-criterion rules; no AI dependency for scoring |
| Next.js + FastAPI | `frontend/` and `backend/` applications |
| SQLAlchemy | Assessment database ORM |
| SQLite or PostgreSQL | SQLite default; PostgreSQL URL supported |
| Proper validation and structured APIs | Pydantic request models, answer shape/option validation, OpenAPI |
| Persist attempts, actions and results | `assessment_attempts` and `assessment_actions`; result snapshot persisted on submit |
| Maintainable structure | Modular monorepo, domain modules, scenario packages and documentation |
| GitHub repository | Project root ready for repository commit |
| Functional interactive sandbox | Six playable scenario packages with five tasks each |
| README, architecture, database schema and scoring docs | Root README and `docs/` references |
| Deploy to provided AWS instance | Docker Compose/Nginx deployment path; server credentials intentionally not assumed or included |
| Review Vivoki and produce a separate company presentation | This ZIP is the application deliverable; presentation remains a separate assignment artifact |

## Job-description coverage

| JD area | Implementation / treatment |
|---|---|
| Python and FastAPI | FastAPI application and services |
| REST APIs | Structured `/api/*` endpoints and OpenAPI docs |
| PostgreSQL / SQL / Supabase | SQLAlchemy + psycopg optional PostgreSQL; Supabase Storage adapter |
| Next.js / React / TypeScript | Next.js frontend and client components |
| Bugs, reliability and tests | Pytest, TypeScript, ESLint, health checks and error handling |
| Maintainable code and API/database documentation | Module boundaries, docs and migration history |
| DigitalOcean / Ubuntu | Generic Docker Compose host procedure documented for Ubuntu/DigitalOcean as well as AWS |
| Docker / Docker Compose | Multi-stage frontend Dockerfile, backend Dockerfile, Compose services and named volumes |
| Nginx, DNS, SSL | Nginx reverse proxy included; domain/TLS steps documented for later certificate provisioning |
| Secure environment variables | `.env.example`, generated local `.env`, secret separation and no browser exposure of internal key |
| CI/CD / GitHub Actions | **No GitHub Actions workflow is included**, per user's explicit instruction. Manual Docker deployment script is provided. |
| AI development tools / agentic workflows | Development/review process documented; AI-generated code must be inspected and tested. No runtime AI service is required for scoring. |
| Git / GitHub collaboration | Repository structure and documentation suitable for version control |
| Vercel preview | Optional frontend configuration and deployment constraints documented; full self-hosted Docker stack remains primary |
| Ownership from feature to deployment | Complete application path, test commands, operations and manual deployment docs |

## Explicitly deferred or environment-dependent

- AWS deployment execution: requires company-provided SSH access and host details; not guessed or embedded.
- Domain, DNS and trusted SSL certificate: require a domain and DNS ownership.
- Production email verification: requires a mail delivery provider and sender domain.
- CI/CD: deliberately not configured; deployment is manual.
- External AI scoring: not used; the primary scoring model is deterministic and written responses are human-review flagged.
