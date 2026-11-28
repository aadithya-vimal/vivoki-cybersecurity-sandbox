import json
import re
from functools import lru_cache
from pathlib import Path
from typing import Any

from fastapi import HTTPException

from app.core.config import settings

SKILLS = {
    "evidence": {"name": "Evidence Analysis & Validation", "weight": 30},
    "risk": {"name": "Security Risk Assessment & Triage", "weight": 40},
    "communication": {"name": "Compliance & Stakeholder Communication", "weight": 30},
}


@lru_cache(maxsize=32)
def _load_cached(slug: str, file_signature: tuple[tuple[str, int], ...]) -> dict[str, Any]:
    # The signature includes evidence files so local authoring changes invalidate the cache.
    del file_signature
    manifest = settings.scenarios_path / slug / "scenario.json"
    data = json.loads(manifest.read_text(encoding="utf-8"))
    evidence_root = (settings.scenarios_path / slug / "evidence").resolve()
    for evidence in data.get("evidence", []):
        evidence_path = (evidence_root / evidence["file"]).resolve()
        if evidence_root not in evidence_path.parents or not evidence_path.is_file():
            raise HTTPException(status_code=500, detail=f"Invalid evidence file in scenario {slug}")
        evidence["content"] = evidence_path.read_text(encoding="utf-8")
    return data


def get_scenario(slug: str) -> dict[str, Any]:
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
        raise HTTPException(status_code=404, detail="Assessment scenario not found")
    scenario_dir = (settings.scenarios_path / slug).resolve()
    root = settings.scenarios_path.resolve()
    manifest = scenario_dir / "scenario.json"
    if root not in scenario_dir.parents or not manifest.is_file():
        raise HTTPException(status_code=404, detail="Assessment scenario not found")
    files = [manifest, *sorted((scenario_dir / "evidence").glob("*"))]
    signature = tuple((str(path), path.stat().st_mtime_ns) for path in files if path.is_file())
    return _load_cached(slug, signature)


def list_scenarios() -> list[dict[str, Any]]:
    result = []
    if not settings.scenarios_path.exists():
        return result
    for manifest in sorted(settings.scenarios_path.glob("*/scenario.json")):
        scenario = get_scenario(manifest.parent.name)
        max_points = sum(task["maxPoints"] for task in scenario["tasks"])
        result.append({
            "slug": scenario["slug"],
            "title": scenario["title"],
            "pillar": scenario["pillar"],
            "function": scenario["function"],
            "level": scenario["level"],
            "minutes": scenario["minutes"],
            "summary": scenario["summary"],
            "taskCount": len(scenario["tasks"]),
            "evidenceCount": len(scenario["evidence"]),
            "maxPoints": max_points,
        })
    return result


def public_scenario(scenario: dict[str, Any], include_content: bool = True) -> dict[str, Any]:
    tasks = []
    for task in scenario["tasks"]:
        public_task = {k: v for k, v in task.items() if k not in {"answerKey", "criteria", "rationale"}}
        tasks.append(public_task)
    evidence = []
    for item in scenario.get("evidence", []):
        public_item = {k: v for k, v in item.items() if include_content or k != "content"}
        evidence.append(public_item)
    return {**scenario, "tasks": tasks, "evidence": evidence}
