"""Assessment-attempt domain operations shared by the HTTP layer."""

import json
from typing import Any

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.models import AssessmentAction, AssessmentAttempt
from app.modules.scenarios.service import get_scenario, public_scenario


def owned_attempt(db: Session, attempt_id: str, user_id: str) -> AssessmentAttempt:
    attempt = db.get(AssessmentAttempt, attempt_id)
    if not attempt or attempt.user_id != user_id:
        raise HTTPException(status_code=404, detail="Assessment attempt not found")
    return attempt


def answers_for_attempt(db: Session, attempt_id: str) -> dict[str, Any]:
    actions = db.scalars(
        select(AssessmentAction)
        .where(
            AssessmentAction.attempt_id == attempt_id,
            AssessmentAction.action_type == "answer_saved",
        )
        .order_by(AssessmentAction.created_at.asc())
    ).all()
    answers: dict[str, Any] = {}
    for action in actions:
        payload = json.loads(action.payload_json or "{}")
        answers[action.target_id or ""] = payload.get("answer")
    return answers


def attempt_number_map(db: Session, user_id: str) -> dict[str, int]:
    rows = db.scalars(
        select(AssessmentAttempt)
        .where(AssessmentAttempt.user_id == user_id)
        .order_by(AssessmentAttempt.started_at.asc(), AssessmentAttempt.id.asc())
    ).all()
    counts: dict[str, int] = {}
    mapping: dict[str, int] = {}
    for row in rows:
        counts[row.scenario_slug] = counts.get(row.scenario_slug, 0) + 1
        mapping[row.id] = counts[row.scenario_slug]
    return mapping


def attempt_number_for(db: Session, attempt: AssessmentAttempt) -> int:
    return attempt_number_map(db, attempt.user_id).get(attempt.id, 1)


def attempt_payload(db: Session, attempt: AssessmentAttempt, include_scenario: bool = True) -> dict[str, Any]:
    scenario = get_scenario(attempt.scenario_slug)
    actions = db.scalars(
        select(AssessmentAction)
        .where(AssessmentAction.attempt_id == attempt.id)
        .order_by(AssessmentAction.created_at.asc())
    ).all()
    payload = {
        "id": attempt.id,
        "scenarioSlug": attempt.scenario_slug,
        "attemptNumber": attempt_number_for(db, attempt),
        "status": attempt.status,
        "startedAt": attempt.started_at.isoformat(),
        "submittedAt": attempt.submitted_at.isoformat() if attempt.submitted_at else None,
        "answers": answers_for_attempt(db, attempt.id),
        "actions": [
            {"type": action.action_type, "targetId": action.target_id, "createdAt": action.created_at.isoformat()}
            for action in actions
        ],
        "result": json.loads(attempt.result_json) if attempt.result_json else None,
    }
    if include_scenario:
        payload["scenario"] = public_scenario(scenario)
    return payload
