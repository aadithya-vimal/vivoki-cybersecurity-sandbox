# API reference

FastAPI route definitions live in `backend/app/api/routes.py`. Request bodies are validated with Pydantic. Interactive API documentation is available at `/api-docs` on the private API service.

All `/api/*` routes except `/api/health` require the internal service key and an authenticated user ID. The Next.js BFF supplies these after validating the Better Auth session.

## Scenario catalogue

### `GET /api/assessments`
Returns a catalogue of scenario metadata and the three competency definitions/weights.

### `GET /api/assessments/{slug}`
Returns a candidate-safe scenario including briefing, objectives, tasks, evidence metadata/content, messages and finding items. Task `answerKey`, `criteria` and `rationale` are redacted.

## Attempts

### `POST /api/attempts`

Request:

```json
{ "scenarioSlug": "governance-risk-compliance" }
```

Creates an owned `in_progress` attempt and an `attempt_started` action.

### `GET /api/attempts`
Lists up to 50 attempts for the signed-in user.

### `GET /api/attempts/{attempt_id}`
Returns the user's attempt, saved answers, action history and candidate-safe scenario.

### `POST /api/attempts/{attempt_id}/actions`

Request examples:

```json
{ "actionType": "evidence_opened", "targetId": "ev-policy", "payload": {} }
{ "actionType": "message_viewed", "targetId": "msg-ciso", "payload": {} }
{ "actionType": "answer_saved", "targetId": "grc-evidence-1", "payload": { "answer": "b" } }
```

Allowed action types are `answer_saved`, `evidence_opened`, `message_viewed`, `task_opened` and `triage_opened`. Answers are checked against the scenario task's expected shape and option IDs. Submitted attempts are immutable.

### `POST /api/attempts/{attempt_id}/submit`
Scores the latest saved answer per task, stores the result snapshot and marks the attempt completed. Repeated submission returns the existing result.

### `GET /api/results/{attempt_id}`
Returns a result only after submission and only to the attempt owner.

## Dashboard

### `GET /api/dashboard`
Returns the total number of available scenarios, started/completed counts, average score and recent attempt summaries.

## Evidence upload

### `POST /api/assets`
Multipart upload with a `file` field. Allowed MIME types are plain text, Markdown, PDF, PNG, JPEG, WEBP and CSV. Maximum size is 10 MB. Uploads are stored in local `/data/uploads` by default or Supabase Storage when configured.

## Error conventions

- `401`: missing/invalid internal service identity or authenticated user.
- `404`: missing scenario, resource or attempt not owned by the requesting user.
- `409`: attempt is already submitted or results are requested before submission.
- `413`: upload exceeds the size limit.
- `415`: unsupported upload media type.
- `422`: malformed request or invalid scenario answer.
- `502`: BFF cannot reach FastAPI.
