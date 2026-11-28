"""User profile operations."""
import json
from datetime import datetime, timezone
from typing import Any
from sqlalchemy.orm import Session
from app.database.models import UserProfile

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

def update_profile(db: Session, user_id: str, display_name: str | None = None, preferences: dict[str, Any] | None = None) -> UserProfile:
    profile = get_or_create_profile(db, user_id)
    if display_name is not None:
        profile.display_name = display_name[:128]
    if preferences is not None:
        existing = json.loads(profile.preferences_json or "{}")
        existing.update(preferences)
        profile.preferences_json = json.dumps(existing)
    profile.updated_at = datetime.now(timezone.utc)
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile

def profile_to_dict(profile: UserProfile) -> dict[str, Any]:
    return {
        "userId": profile.user_id,
        "displayName": profile.display_name,
        "preferences": json.loads(profile.preferences_json or "{}"),
        "updatedAt": profile.updated_at.isoformat(),
    }
