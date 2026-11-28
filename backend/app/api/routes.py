"""HTTP routes. Domain rules live in ``app.modules`` rather than this transport layer."""

import json
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.api.dependencies import current_user_id
from app.database.models import AssessmentAction, AssessmentAttempt
from app.database.session import get_db
from app.modules.assessments.service import answers_for_attempt, attempt_number_for, attempt_number_map, attempt_payload, owned_attempt
from app.modules.evidence.service import MAX_UPLOAD_BYTES, require_evidence, store_uploaded_evidence
from app.modules.messaging.service import require_message
from app.modules.scenarios.service import SKILLS, get_scenario, list_scenarios, public_scenario
from app.modules.scoring.service import evaluate_assessment
from app.modules.triage.service import validate_task_answer

router = APIRouter(prefix="/api")


class StartAttempt(BaseModel):
    scenarioSlug: str = Field(min_length=3, max_length=96)


class RecordAction(BaseModel):
    actionType: str = Field(min_length=3, max_length=48)
    targetId: str | None = Field(default=None, max_length=128)
    payload: dict[str, Any] = Field(default_factory=dict)


@router.get("/health")
def health():
    return {"status": "ok", "service": "assessment-api", "time": datetime.now(timezone.utc).isoformat()}


@router.get("/assessments")
def assessments(_user_id: str = Depends(current_user_id)):
    catalog = list_scenarios()
    return {"items": catalog, "count": len(catalog), "skills": SKILLS}


@router.get("/assessments/{slug}")
def assessment_detail(slug: str, _user_id: str = Depends(current_user_id)):
    return public_scenario(get_scenario(slug))


@router.post("/attempts", status_code=201)
def start_attempt(body: StartAttempt, user_id: str = Depends(current_user_id), db: Session = Depends(get_db)):
    scenario = get_scenario(body.scenarioSlug)
    attempt = AssessmentAttempt(user_id=user_id, scenario_slug=scenario["slug"])
    db.add(attempt)
    db.flush()
    db.add(AssessmentAction(
        attempt_id=attempt.id, actor_user_id=user_id, action_type="attempt_started",
        target_id=scenario["slug"], payload_json="{}",
    ))
    db.commit()
    db.refresh(attempt)
    return attempt_payload(db, attempt)


@router.get("/attempts")
def list_attempts(user_id: str = Depends(current_user_id), db: Session = Depends(get_db)):
    num_map = attempt_number_map(db, user_id)
    attempts = db.scalars(
        select(AssessmentAttempt).where(AssessmentAttempt.user_id == user_id)
        .order_by(desc(AssessmentAttempt.started_at)).limit(50)
    ).all()
    items = []
    for attempt in attempts:
        scenario = get_scenario(attempt.scenario_slug)
        items.append({
            "id": attempt.id, "scenarioSlug": attempt.scenario_slug,
            "attemptNumber": num_map.get(attempt.id, 1),
            "title": scenario["title"], "pillar": scenario["pillar"],
            "status": attempt.status, "startedAt": attempt.started_at.isoformat(),
            "submittedAt": attempt.submitted_at.isoformat() if attempt.submitted_at else None,
            "overallScore": json.loads(attempt.result_json).get("overallScore") if attempt.result_json else None,
        })
    return {"items": items}


@router.get("/attempts/{attempt_id}")
def get_attempt(attempt_id: str, user_id: str = Depends(current_user_id), db: Session = Depends(get_db)):
    return attempt_payload(db, owned_attempt(db, attempt_id, user_id))


@router.post("/attempts/{attempt_id}/actions", status_code=201)
def record_action(
    attempt_id: str, body: RecordAction, user_id: str = Depends(current_user_id), db: Session = Depends(get_db)
):
    attempt = owned_attempt(db, attempt_id, user_id)
    if attempt.status != "in_progress":
        raise HTTPException(status_code=409, detail="This assessment has already been submitted")

    allowed = {"answer_saved", "evidence_opened", "message_viewed", "task_opened", "triage_opened"}
    if body.actionType not in allowed:
        raise HTTPException(status_code=422, detail="Unsupported action type")

    scenario = get_scenario(attempt.scenario_slug)
    if body.actionType == "evidence_opened":
        require_evidence(scenario, body.targetId)
    elif body.actionType == "message_viewed":
        require_message(scenario, body.targetId)
    elif body.actionType in {"task_opened", "triage_opened", "answer_saved"}:
        task = next((item for item in scenario["tasks"] if item["id"] == body.targetId), None)
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")
        if body.actionType == "answer_saved":
            validate_task_answer(task, body.payload.get("answer"))

    action = AssessmentAction(
        attempt_id=attempt.id, actor_user_id=user_id, action_type=body.actionType,
        target_id=body.targetId, payload_json=json.dumps(body.payload, ensure_ascii=False),
    )
    db.add(action)
    db.commit()
    return {"saved": True, "actionId": action.id}


@router.post("/attempts/{attempt_id}/submit")
def submit_attempt(attempt_id: str, user_id: str = Depends(current_user_id), db: Session = Depends(get_db)):
    attempt = owned_attempt(db, attempt_id, user_id)
    if attempt.status == "completed" and attempt.result_json:
        return json.loads(attempt.result_json)

    scenario = get_scenario(attempt.scenario_slug)
    answers = answers_for_attempt(db, attempt.id)
    result = evaluate_assessment(scenario, answers, actions_count=len(attempt.actions))
    attempt.status = "completed"
    attempt.submitted_at = datetime.now(timezone.utc)
    attempt.result_json = json.dumps(result, ensure_ascii=False)
    db.add(AssessmentAction(
        attempt_id=attempt.id, actor_user_id=user_id, action_type="attempt_submitted",
        target_id=attempt.scenario_slug, payload_json=json.dumps({"overallScore": result["overallScore"]}),
    ))
    db.commit()
    return result


@router.get("/results/{attempt_id}")
def get_result(attempt_id: str, user_id: str = Depends(current_user_id), db: Session = Depends(get_db)):
    attempt = owned_attempt(db, attempt_id, user_id)
    if attempt.status != "completed" or not attempt.result_json:
        raise HTTPException(status_code=409, detail="Assessment has not been submitted")
    data = json.loads(attempt.result_json)
    data["attemptNumber"] = attempt_number_for(db, attempt)
    return data


@router.get("/dashboard")
def dashboard(user_id: str = Depends(current_user_id), db: Session = Depends(get_db)):
    from app.modules.badges.service import compute_user_badges
    from app.modules.baseline.service import get_saved_baseline

    attempts = db.scalars(select(AssessmentAttempt).where(AssessmentAttempt.user_id == user_id)).all()
    num_map = attempt_number_map(db, user_id)
    completed = [attempt for attempt in attempts if attempt.status == "completed" and attempt.result_json]
    completed_sorted = sorted(completed, key=lambda item: item.submitted_at or item.started_at)
    scores = [json.loads(attempt.result_json)["overallScore"] for attempt in completed_sorted]
    recent = sorted(attempts, key=lambda item: item.started_at, reverse=True)[:5]

    performance_trend = []
    domain_assessment_scores: dict[str, list[float]] = {}
    skill_assessment_scores: dict[str, list[float]] = {"evidence": [], "risk": [], "communication": []}

    for idx, attempt in enumerate(completed_sorted, start=1):
        scenario = get_scenario(attempt.scenario_slug)
        result_data = json.loads(attempt.result_json)
        skills = result_data.get("skills", {})
        overall = result_data.get("overallScore", 0)
        fn = scenario["function"]
        att_num = num_map.get(attempt.id, 1)
        domain_assessment_scores.setdefault(fn, []).append(overall)
        for sk in ("evidence", "risk", "communication"):
            if sk in skills:
                skill_assessment_scores[sk].append(skills[sk].get("percentage", 0))
        performance_trend.append(
            {
                "attemptId": attempt.id,
                "attemptNumber": att_num,
                "label": f"{fn} #{att_num}",
                "title": scenario["title"],
                "function": fn,
                "score": overall,
                "evidence": skills.get("evidence", {}).get("percentage", 0),
                "risk": skills.get("risk", {}).get("percentage", 0),
                "communication": skills.get("communication", {}).get("percentage", 0),
                "submittedAt": (attempt.submitted_at or attempt.started_at).isoformat(),
            }
        )

    baseline = get_saved_baseline(db, user_id)
    if baseline and baseline.get("completedAt"):
        b_skills = baseline.get("skills", {})
        performance_trend.insert(
            0,
            {
                "attemptId": "baseline",
                "label": "BASELINE",
                "title": "Foundational Cybersecurity Diagnostic (18 Qs)",
                "function": "BASELINE",
                "score": baseline.get("overallScore", 0),
                "evidence": b_skills.get("evidence", {}).get("percentage", 0),
                "risk": b_skills.get("risk", {}).get("percentage", 0),
                "communication": b_skills.get("communication", {}).get("percentage", 0),
                "submittedAt": baseline["completedAt"],
            },
        )
    baseline_domains = (baseline or {}).get("domains", {})
    well_roundedness = []
    for dom in ("GOVERN", "IDENTIFY", "PROTECT", "DETECT", "RESPOND", "RECOVER"):
        b_val = float(baseline_domains.get(dom, 0.0))
        a_list = domain_assessment_scores.get(dom, [])
        a_val = round(sum(a_list) / len(a_list), 1) if a_list else None
        current_val = a_val if a_val is not None else b_val
        well_roundedness.append(
            {
                "domain": dom,
                "baseline": b_val,
                "assessment": a_val,
                "current": current_val,
            }
        )

    baseline_skills = (baseline or {}).get("skills", {})
    competency_radar = []
    skill_names = {
        "evidence": "Evidence Analysis",
        "risk": "Risk Triage",
        "communication": "Communication",
    }
    combined_skill_scores: dict[str, float] = {}
    for sk in ("evidence", "risk", "communication"):
        b_pct = float(baseline_skills.get(sk, {}).get("percentage", 0.0))
        a_list = skill_assessment_scores[sk]
        a_pct = round(sum(a_list) / len(a_list), 1) if a_list else None
        curr = a_pct if a_pct is not None else b_pct
        combined_skill_scores[sk] = curr
        competency_radar.append(
            {
                "skill": skill_names[sk],
                "baseline": b_pct,
                "current": curr,
            }
        )

    strengths: list[str] = []
    weaknesses: list[str] = []
    if baseline or completed:
        sorted_domains = sorted(well_roundedness, key=lambda d: d["current"], reverse=True)
        for item in sorted_domains:
            if item["current"] >= 75:
                strengths.append(f"{item['domain']} ({item['current']}%)")
            elif item["current"] < 65:
                weaknesses.append(f"{item['domain']} ({item['current']}%)")
        if not strengths and sorted_domains:
            strengths.append(f"Top domain: {sorted_domains[0]['domain']} ({sorted_domains[0]['current']}%)")
        if not weaknesses and sorted_domains and sorted_domains[-1]["current"] < 85:
            weaknesses.append(f"Growth area: {sorted_domains[-1]['domain']} ({sorted_domains[-1]['current']}%)")

    badge_summary = compute_user_badges(db, user_id)

    return {
        "totalAssessments": len(list_scenarios()),
        "started": len(attempts),
        "completed": len(completed),
        "averageScore": round(sum(scores) / len(scores), 1) if scores else None,
        "baseline": baseline,
        "wellRoundedness": well_roundedness,
        "competencyRadar": competency_radar,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "earnedBadgesCount": badge_summary["earnedCount"],
        "totalBadgesCount": badge_summary["totalCount"],
        "performanceTrend": performance_trend,
        "recentAttempts": [
            {"id": attempt.id, "scenarioSlug": attempt.scenario_slug,
             "attemptNumber": num_map.get(attempt.id, 1),
             "title": get_scenario(attempt.scenario_slug)["title"],
             "status": attempt.status, "startedAt": attempt.started_at.isoformat(),
             "score": json.loads(attempt.result_json)["overallScore"] if attempt.result_json else None}
            for attempt in recent
        ],
    }


@router.post("/assets", status_code=201)
async def upload_asset(file: UploadFile = File(...), user_id: str = Depends(current_user_id)):
    content = await file.read(MAX_UPLOAD_BYTES + 1)
    stored = store_uploaded_evidence(
        file.filename or "evidence", content, file.content_type or "application/octet-stream"
    )
    return {"key": stored.key, "storage": stored.backend, "uploadedBy": user_id, "size": len(content)}


# --- Audit events ---

class RecordAuditEvent(BaseModel):
    eventType: str = Field(min_length=3, max_length=64)
    payload: dict[str, Any] = Field(default_factory=dict)

@router.post("/attempts/{attempt_id}/audit", status_code=201)
def record_audit_event(
    attempt_id: str, body: RecordAuditEvent,
    user_id: str = Depends(current_user_id), db: Session = Depends(get_db)
):
    from app.modules.audit.service import record_event, ALLOWED_EVENT_TYPES
    attempt = owned_attempt(db, attempt_id, user_id)
    if body.eventType not in ALLOWED_EVENT_TYPES:
        raise HTTPException(status_code=422, detail="Unsupported audit event type")
    event = record_event(db, attempt.id, user_id, body.eventType, body.payload)
    return {"recorded": True, "eventId": event.id}

@router.get("/attempts/{attempt_id}/audit")
def get_audit_events(
    attempt_id: str, user_id: str = Depends(current_user_id), db: Session = Depends(get_db)
):
    from app.modules.audit.service import list_events
    attempt = owned_attempt(db, attempt_id, user_id)
    return {"attemptId": attempt.id, "events": list_events(db, attempt.id)}

# --- User profile ---

class UpdateProfile(BaseModel):
    displayName: str | None = Field(default=None, max_length=128)
    avatarUrl: str | None = Field(default=None, max_length=700000)
    jobTitle: str | None = Field(default=None, max_length=100)
    department: str | None = Field(default=None, max_length=100)
    organization: str | None = Field(default=None, max_length=120)
    timezone: str | None = Field(default=None, max_length=64)
    locale: str | None = Field(default=None, max_length=24)
    bio: str | None = Field(default=None, max_length=500)
    preferences: dict[str, Any] | None = Field(default=None)

@router.get("/users/profile")
def get_profile(user_id: str = Depends(current_user_id), db: Session = Depends(get_db)):
    from app.modules.users.service import get_or_create_profile, profile_to_dict
    return profile_to_dict(get_or_create_profile(db, user_id))

@router.patch("/users/profile")
def update_user_profile(
    body: UpdateProfile, user_id: str = Depends(current_user_id), db: Session = Depends(get_db)
):
    from app.modules.users.service import update_profile, profile_to_dict
    if body.avatarUrl is not None and body.avatarUrl != "":
        allowed_prefixes = ("data:image/png;base64,", "data:image/jpeg;base64,", "data:image/webp;base64,")
        if not body.avatarUrl.startswith(allowed_prefixes):
            raise HTTPException(status_code=422, detail="Avatar must be a PNG, JPEG, or WebP data URL.")
    extra = {
        "avatarUrl": body.avatarUrl,
        "jobTitle": body.jobTitle,
        "department": body.department,
        "organization": body.organization,
        "timezone": body.timezone,
        "locale": body.locale,
        "bio": body.bio,
    }
    profile = update_profile(
        db,
        user_id,
        display_name=body.displayName,
        preferences=body.preferences,
        extra_fields=extra,
    )
    return profile_to_dict(profile)


@router.get("/users/export")
def export_my_data(user_id: str = Depends(current_user_id), db: Session = Depends(get_db)):
    from app.modules.users.service import export_user_data
    return export_user_data(db, user_id)


@router.delete("/users/me")
def delete_my_data(user_id: str = Depends(current_user_id), db: Session = Depends(get_db)):
    from app.modules.users.service import delete_user_data
    return delete_user_data(db, user_id)


# --- Foundational baseline diagnostic & badges ---

class SubmitBaseline(BaseModel):
    answers: dict[str, int] = Field(default_factory=dict)


@router.get("/users/baseline")
def get_baseline(user_id: str = Depends(current_user_id), db: Session = Depends(get_db)):
    from app.modules.baseline.service import get_public_baseline_questions, get_saved_baseline
    return {
        "questions": get_public_baseline_questions(),
        "result": get_saved_baseline(db, user_id),
    }


@router.post("/users/baseline")
def submit_baseline(
    body: SubmitBaseline, user_id: str = Depends(current_user_id), db: Session = Depends(get_db)
):
    from app.modules.badges.service import compute_user_badges
    from app.modules.baseline.service import score_and_save_baseline

    result = score_and_save_baseline(db, user_id, body.answers)
    badges = compute_user_badges(db, user_id)
    return {
        "result": result,
        "earnedBadges": [b for b in badges["badges"] if b["earned"]],
    }


@router.get("/badges")
def list_badges(user_id: str = Depends(current_user_id), db: Session = Depends(get_db)):
    from app.modules.badges.service import compute_user_badges
    return compute_user_badges(db, user_id)
