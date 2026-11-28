"""User profile, data export, and account erasure operations."""
import json
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.database.models import AssessmentAction, AssessmentAttempt, AuditEvent, UserProfile


PROFILE_EXTRA_KEYS = ("avatarUrl", "jobTitle", "department", "organization", "timezone", "locale", "bio")


def get_or_create_profile(db: Session, user_id: str) -> UserProfile:
    profile = db.get(UserProfile, user_id)
    if not profile:
        profile = UserProfile(
            user_id=user_id,
            display_name=None,
            preferences_json="{}",
            updated_at=datetime.now(timezone.utc),
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile


def update_profile(
    db: Session,
    user_id: str,
    display_name: str | None = None,
    preferences: dict[str, Any] | None = None,
    extra_fields: dict[str, Any] | None = None,
) -> UserProfile:
    profile = get_or_create_profile(db, user_id)
    if display_name is not None:
        profile.display_name = display_name.strip()[:128] or None
    stored = json.loads(profile.preferences_json or "{}")
    if preferences is not None:
        current_prefs = stored.get("preferences")
        if not isinstance(current_prefs, dict):
            current_prefs = {}
        current_prefs.update(preferences)
        stored["preferences"] = current_prefs
    if extra_fields:
        for key in PROFILE_EXTRA_KEYS:
            if key in extra_fields and extra_fields[key] is not None:
                val = extra_fields[key]
                if isinstance(val, str):
                    max_len = 700000 if key == "avatarUrl" else 500
                    stored[key] = val[:max_len]
                else:
                    stored[key] = val
    profile.preferences_json = json.dumps(stored)
    profile.updated_at = datetime.now(timezone.utc)
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile


def profile_to_dict(profile: UserProfile) -> dict[str, Any]:
    stored = json.loads(profile.preferences_json or "{}")
    prefs = stored.get("preferences") if isinstance(stored.get("preferences"), dict) else {}
    # Backward compatibility for flat keys stored prior to nested preferences
    for legacy_key in ("reducedMotion",):
        if legacy_key in stored and legacy_key not in prefs:
            prefs[legacy_key] = stored[legacy_key]
    return {
        "userId": profile.user_id,
        "displayName": profile.display_name,
        "avatarUrl": stored.get("avatarUrl") or "",
        "jobTitle": stored.get("jobTitle") or "",
        "department": stored.get("department") or "",
        "organization": stored.get("organization") or "",
        "timezone": stored.get("timezone") or "UTC",
        "locale": stored.get("locale") or "en-US",
        "bio": stored.get("bio") or "",
        "preferences": prefs,
        "updatedAt": profile.updated_at.isoformat(),
    }


def export_user_data(db: Session, user_id: str) -> dict[str, Any]:
    profile = db.get(UserProfile, user_id)
    attempts = db.scalars(
        select(AssessmentAttempt)
        .where(AssessmentAttempt.user_id == user_id)
        .order_by(AssessmentAttempt.started_at)
    ).all()
    attempt_ids = [a.id for a in attempts]
    actions_by_attempt: dict[str, list[dict[str, Any]]] = {aid: [] for aid in attempt_ids}
    audits_by_attempt: dict[str, list[dict[str, Any]]] = {aid: [] for aid in attempt_ids}

    if attempt_ids:
        actions = db.scalars(
            select(AssessmentAction)
            .where(AssessmentAction.attempt_id.in_(attempt_ids))
            .order_by(AssessmentAction.created_at)
        ).all()
        for act in actions:
            actions_by_attempt[act.attempt_id].append(
                {
                    "id": act.id,
                    "actionType": act.action_type,
                    "targetId": act.target_id,
                    "payload": json.loads(act.payload_json or "{}"),
                    "createdAt": act.created_at.isoformat(),
                }
            )
        audits = db.scalars(
            select(AuditEvent)
            .where(AuditEvent.attempt_id.in_(attempt_ids))
            .order_by(AuditEvent.created_at)
        ).all()
        for evt in audits:
            audits_by_attempt[evt.attempt_id].append(
                {
                    "id": evt.id,
                    "eventType": evt.event_type,
                    "payload": json.loads(evt.payload_json or "{}"),
                    "createdAt": evt.created_at.isoformat(),
                }
            )

    return {
        "exportedAt": datetime.now(timezone.utc).isoformat(),
        "userId": user_id,
        "profile": profile_to_dict(profile) if profile else None,
        "attempts": [
            {
                "id": a.id,
                "scenarioSlug": a.scenario_slug,
                "status": a.status,
                "startedAt": a.started_at.isoformat(),
                "submittedAt": a.submitted_at.isoformat() if a.submitted_at else None,
                "result": json.loads(a.result_json) if a.result_json else None,
                "actions": actions_by_attempt.get(a.id, []),
                "auditEvents": audits_by_attempt.get(a.id, []),
            }
            for a in attempts
        ],
    }


def delete_user_data(db: Session, user_id: str) -> dict[str, Any]:
    attempt_ids = list(
        db.scalars(select(AssessmentAttempt.id).where(AssessmentAttempt.user_id == user_id)).all()
    )
    audit_deleted = 0
    actions_deleted = 0
    if attempt_ids:
        audit_res = db.execute(
            delete(AuditEvent).where(
                (AuditEvent.user_id == user_id) | (AuditEvent.attempt_id.in_(attempt_ids))
            )
        )
        audit_deleted = audit_res.rowcount or 0
        actions_res = db.execute(
            delete(AssessmentAction).where(AssessmentAction.attempt_id.in_(attempt_ids))
        )
        actions_deleted = actions_res.rowcount or 0
    else:
        audit_res = db.execute(delete(AuditEvent).where(AuditEvent.user_id == user_id))
        audit_deleted = audit_res.rowcount or 0

    attempts_res = db.execute(delete(AssessmentAttempt).where(AssessmentAttempt.user_id == user_id))
    attempts_deleted = attempts_res.rowcount or 0
    profile_res = db.execute(delete(UserProfile).where(UserProfile.user_id == user_id))
    profile_deleted = profile_res.rowcount or 0

    db.commit()
    return {
        "deleted": True,
        "attemptsDeleted": attempts_deleted,
        "actionsDeleted": actions_deleted,
        "auditEventsDeleted": audit_deleted,
        "profileDeleted": bool(profile_deleted),
    }
