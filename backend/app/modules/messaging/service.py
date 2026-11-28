"""Stakeholder-message lookup and validation."""

from fastapi import HTTPException


def require_message(scenario: dict, message_id: str | None) -> dict:
    message = next((item for item in scenario.get("messages", []) if item["id"] == message_id), None)
    if not message:
        raise HTTPException(status_code=404, detail="Stakeholder message not found")
    return message
