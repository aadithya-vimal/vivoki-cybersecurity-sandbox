"""Audit event domain operations."""
import json
from datetime import datetime, timezone
from typing import Any
from uuid import uuid4
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.database.models import AuditEvent

ALLOWED_EVENT_TYPES = {
    "tab_hidden", "tab_visible", "window_blur", "window_focus",
    "fullscreen_enter", "fullscreen_exit", "clipboard_paste",
    "clipboard_copy", "assessment_start", "assessment_submit",
}

def record_event(db: Session, attempt_id: str, user_id: str, event_type: str, payload: dict[str, Any]) -> AuditEvent:
    if event_type not in ALLOWED_EVENT_TYPES:
        raise ValueError(f"Unknown event type: {event_type}")
    event = AuditEvent(
        id=str(uuid4()),
        attempt_id=attempt_id,
        user_id=user_id,
        event_type=event_type,
        payload_json=json.dumps(payload),
        created_at=datetime.now(timezone.utc),
    )
    db.add(event)
    db.commit()
    return event

def list_events(db: Session, attempt_id: str) -> list[dict[str, Any]]:
    events = db.scalars(
        select(AuditEvent)
        .where(AuditEvent.attempt_id == attempt_id)
        .order_by(AuditEvent.created_at.asc())
    ).all()
    return [
        {
            "id": e.id,
            "eventType": e.event_type,
            "payload": json.loads(e.payload_json or "{}"),
            "createdAt": e.created_at.isoformat(),
        }
        for e in events
    ]
