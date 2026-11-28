"""Server-side validation for candidate task answers and triage decisions."""

from typing import Any

from fastapi import HTTPException


def validate_task_answer(task: dict[str, Any], answer: Any) -> None:
    task_type = task["type"]
    if task_type == "single_choice":
        allowed = {option["id"] for option in task.get("options", [])}
        if not isinstance(answer, str) or answer not in allowed:
            raise HTTPException(status_code=422, detail="Select one of the available options")
        return

    if task_type == "multi_select":
        allowed = {option["id"] for option in task.get("options", [])}
        if (
            not isinstance(answer, list)
            or not all(isinstance(item, str) for item in answer)
            or len(answer) != len(set(answer))
            or not set(answer).issubset(allowed)
        ):
            raise HTTPException(status_code=422, detail="Select only valid, unique options")
        return

    if task_type == "classification":
        if not isinstance(answer, dict) or not all(
            isinstance(key, str) and isinstance(value, str) for key, value in answer.items()
        ):
            raise HTTPException(status_code=422, detail="Classification must be an object of string values")
        item_options = {item["id"]: set(item.get("options", [])) for item in task.get("items", [])}
        if not set(answer).issubset(item_options) or any(
            value not in item_options[item_id] for item_id, value in answer.items()
        ):
            raise HTTPException(status_code=422, detail="Classification contains an unknown item or value")
        return

    if task_type == "written":
        if not isinstance(answer, str) or len(answer) > 6000:
            raise HTTPException(status_code=422, detail="Written response must be text under 6000 characters")
        return

    raise HTTPException(status_code=422, detail="Unsupported task type")
