"""Deterministic cybersecurity credential & badge evaluation engine."""
import json
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.models import AssessmentAttempt
from app.modules.baseline.service import get_saved_baseline
from app.modules.users.service import get_or_create_profile


BADGE_DEFINITIONS: list[dict[str, str]] = [
    {
        "id": "cybersecurity-pioneer",
        "title": "Cybersecurity Pioneer",
        "category": "ONBOARDING",
        "ribbon": "WORKSPACE MEMBER",
        "description": "Created your Vivoki Cybersecurity Sandbox account and initialised your workspace.",
        "color": "cyan",
        "icon": "sparkles",
    },
    {
        "id": "baseline-calibrated",
        "title": "Baseline Calibrated",
        "category": "DIAGNOSTIC",
        "ribbon": "FOUNDATIONAL",
        "description": "Completed the 18-question foundational cybersecurity & compliance diagnostic.",
        "color": "blue",
        "icon": "compass",
    },
    {
        "id": "governance-steward",
        "title": "Governance Steward",
        "category": "GOVERN",
        "ribbon": "GRC ASSURANCE",
        "description": "Completed the Governance, Risk & Compliance assessment (The Unowned Control).",
        "color": "cyan",
        "icon": "scale",
    },
    {
        "id": "exposure-hunter",
        "title": "Exposure Hunter",
        "category": "IDENTIFY",
        "ribbon": "ASSET DISCOVERY",
        "description": "Completed the Asset & Exposure Assessment (The Unknown Asset).",
        "color": "emerald",
        "icon": "radar",
    },
    {
        "id": "access-guardian",
        "title": "Access Guardian",
        "category": "PROTECT",
        "ribbon": "IDENTITY CONTROLS",
        "description": "Completed the Identity & Security Controls assessment (The Privileged Session).",
        "color": "blue",
        "icon": "shield",
    },
    {
        "id": "signal-analyst",
        "title": "Signal Analyst",
        "category": "DETECT",
        "ribbon": "THREAT DETECTION",
        "description": "Completed the Threat Detection & Analysis assessment (Signals in the Noise).",
        "color": "amber",
        "icon": "activity",
    },
    {
        "id": "incident-responder",
        "title": "Incident Responder",
        "category": "RESPOND",
        "ribbon": "CRISIS RESPONSE",
        "description": "Completed the Incident Response & Coordination assessment (Customer Data Exposure).",
        "color": "coral",
        "icon": "flame",
    },
    {
        "id": "continuity-architect",
        "title": "Continuity Architect",
        "category": "RECOVER",
        "ribbon": "RESILIENCE",
        "description": "Completed the Recovery & Business Continuity assessment (Restore with Confidence).",
        "color": "violet",
        "icon": "refresh",
    },
    {
        "id": "evidence-specialist",
        "title": "Evidence Specialist",
        "category": "COMPETENCY",
        "ribbon": "EVIDENCE 80%+",
        "description": "Achieved 80%+ in Evidence Analysis & Validation on the baseline or an assessment.",
        "color": "cyan",
        "icon": "search",
    },
    {
        "id": "risk-strategist",
        "title": "Risk Strategist",
        "category": "COMPETENCY",
        "ribbon": "RISK TRIAGE 80%+",
        "description": "Achieved 80%+ in Security Risk Assessment & Triage on the baseline or an assessment.",
        "color": "amber",
        "icon": "target",
    },
    {
        "id": "executive-communicator",
        "title": "Executive Communicator",
        "category": "COMPETENCY",
        "ribbon": "COMMUNICATION 80%+",
        "description": "Achieved 80%+ in Compliance & Stakeholder Communication on the baseline or an assessment.",
        "color": "blue",
        "icon": "message",
    },
    {
        "id": "full-spectrum-defender",
        "title": "Full-Spectrum Defender",
        "category": "MASTERY",
        "ribbon": "ALL 6 FUNCTIONS",
        "description": "Completed all six NIST CSF 2.0 assessments across the Vivoki Cybersecurity Sandbox.",
        "color": "violet",
        "icon": "award",
    },
]


SCENARIO_BADGE_MAP = {
    "governance-risk-compliance": "governance-steward",
    "asset-exposure-assessment": "exposure-hunter",
    "identity-security-controls": "access-guardian",
    "threat-detection-analysis": "signal-analyst",
    "incident-response-coordination": "incident-responder",
    "recovery-business-continuity": "continuity-architect",
}


def compute_user_badges(db: Session, user_id: str) -> dict[str, Any]:
    profile = get_or_create_profile(db, user_id)
    baseline = get_saved_baseline(db, user_id)
    attempts = db.scalars(
        select(AssessmentAttempt)
        .where(AssessmentAttempt.user_id == user_id, AssessmentAttempt.status == "completed")
        .order_by(AssessmentAttempt.submitted_at)
    ).all()

    earned_dates: dict[str, str] = {
        "cybersecurity-pioneer": profile.updated_at.isoformat(),
    }

    if baseline and baseline.get("completedAt"):
        earned_dates["baseline-calibrated"] = baseline["completedAt"]
        b_skills = baseline.get("skills", {})
        if b_skills.get("evidence", {}).get("percentage", 0) >= 80:
            earned_dates.setdefault("evidence-specialist", baseline["completedAt"])
        if b_skills.get("risk", {}).get("percentage", 0) >= 80:
            earned_dates.setdefault("risk-strategist", baseline["completedAt"])
        if b_skills.get("communication", {}).get("percentage", 0) >= 80:
            earned_dates.setdefault("executive-communicator", baseline["completedAt"])

    completed_slugs: set[str] = set()
    for attempt in attempts:
        ts = (attempt.submitted_at or attempt.started_at).isoformat()
        completed_slugs.add(attempt.scenario_slug)
        badge_id = SCENARIO_BADGE_MAP.get(attempt.scenario_slug)
        if badge_id:
            earned_dates.setdefault(badge_id, ts)
        if attempt.result_json:
            res = json.loads(attempt.result_json)
            skills = res.get("skills", {})
            if skills.get("evidence", {}).get("percentage", 0) >= 80:
                earned_dates.setdefault("evidence-specialist", ts)
            if skills.get("risk", {}).get("percentage", 0) >= 80:
                earned_dates.setdefault("risk-strategist", ts)
            if skills.get("communication", {}).get("percentage", 0) >= 80:
                earned_dates.setdefault("executive-communicator", ts)

    if len(completed_slugs) >= 6 and attempts:
        earned_dates["full-spectrum-defender"] = (attempts[-1].submitted_at or attempts[-1].started_at).isoformat()

    badges = []
    for item in BADGE_DEFINITIONS:
        bid = item["id"]
        badges.append(
            {
                **item,
                "earned": bid in earned_dates,
                "earnedAt": earned_dates.get(bid),
            }
        )

    earned_count = sum(1 for b in badges if b["earned"])
    return {
        "earnedCount": earned_count,
        "totalCount": len(badges),
        "badges": badges,
    }
