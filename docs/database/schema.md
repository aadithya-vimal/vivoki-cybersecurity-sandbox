# Database schema

The application uses two database files by default, each owned by a different migration system.

## Authentication database

**Default file:** `auth.sqlite`  
**Owner:** Better Auth  
**Driver:** `better-sqlite3` + Better Auth's built-in Kysely adapter  
**Optional hosted database:** PostgreSQL through `AUTH_DATABASE_URL` and `pg.Pool`

Better Auth owns the account/session/verification schema. Do not create assessment domain tables in this database. Schema migration is invoked from Next.js Node instrumentation using `getMigrations(auth.options).runMigrations()`.

## Assessment database

**Default file:** `assessment.db`  
**Owner:** SQLAlchemy + Alembic  
**Default URL in Docker:** `sqlite:////data/assessment.db`  
**Optional hosted database:** PostgreSQL through `DATABASE_URL` and `psycopg`

### `assessment_attempts`

| Column | Type | Meaning |
|---|---|---|
| `id` | string UUID | Primary key |
| `user_id` | string | Better Auth user ID; indexed |
| `scenario_slug` | string | Scenario package slug; indexed |
| `status` | string | `in_progress` or `completed` |
| `started_at` | timezone datetime | Attempt start |
| `submitted_at` | nullable timezone datetime | Submission timestamp |
| `result_json` | nullable text | Immutable result snapshot after submission |

Indexes: `user_id`, `scenario_slug`, and composite `(user_id, status)`.

### `assessment_actions`

| Column | Type | Meaning |
|---|---|---|
| `id` | string UUID | Primary key |
| `attempt_id` | string FK | Parent attempt; cascade delete |
| `actor_user_id` | string | Authenticated actor |
| `action_type` | string | Answer, evidence view, message view, task navigation, submission |
| `target_id` | nullable string | Task, evidence or message ID |
| `payload_json` | text | JSON payload; includes answer for `answer_saved` |
| `created_at` | timezone datetime | Event timestamp |

Indexes: `attempt_id`, composite `(attempt_id, action_type)`, composite `(actor_user_id, created_at)`.

### Relationship

One attempt has many action records. Deleting an attempt cascades to its action history. An attempt is only readable or writable by the matching Better Auth user ID.

### Migration history

`backend/migrations/versions/0001_initial_assessment_tables.py` creates both assessment tables and their indexes. Apply with:

```bash
cd backend
alembic upgrade head
```

For schema changes, create a new revision (do not edit an already applied migration):

```bash
alembic revision --autogenerate -m "describe change"
alembic upgrade head
```
