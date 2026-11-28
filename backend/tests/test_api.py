from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.dependencies import current_user_id
from app.database.base import Base
from app.database.session import get_db
from app.main import app
from app.core.config import settings

engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base.metadata.create_all(bind=engine)


def override_db():
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


app.dependency_overrides[get_db] = override_db
client = TestClient(app)
HEADERS = {
    "X-Internal-Api-Key": settings.internal_api_key,
    "X-Authenticated-User-Id": "candidate-test-user",
}


def test_attempt_lifecycle_and_candidate_redaction():
    started = client.post("/api/attempts", headers=HEADERS, json={"scenarioSlug": "governance-risk-compliance"})
    assert started.status_code == 201
    attempt = started.json()
    attempt_id = attempt["id"]
    assert attempt["status"] == "in_progress"
    assert "answerKey" not in attempt["scenario"]["tasks"][0]

    saved = client.post(
        f"/api/attempts/{attempt_id}/actions",
        headers=HEADERS,
        json={"actionType": "answer_saved", "targetId": "grc-evidence-1", "payload": {"answer": "b"}},
    )
    assert saved.status_code == 201

    result = client.post(f"/api/attempts/{attempt_id}/submit", headers=HEADERS, json={})
    assert result.status_code == 200
    assert 0 <= result.json()["overallScore"] <= 100

    completed = client.get(f"/api/results/{attempt_id}", headers=HEADERS)
    assert completed.status_code == 200

    blocked_write = client.post(
        f"/api/attempts/{attempt_id}/actions",
        headers=HEADERS,
        json={"actionType": "answer_saved", "targetId": "grc-evidence-1", "payload": {"answer": "a"}},
    )
    assert blocked_write.status_code == 409


def test_invalid_answer_shape_is_rejected_without_type_error():
    started = client.post("/api/attempts", headers=HEADERS, json={"scenarioSlug": "governance-risk-compliance"})
    attempt_id = started.json()["id"]
    invalid = client.post(
        f"/api/attempts/{attempt_id}/actions",
        headers=HEADERS,
        json={"actionType": "answer_saved", "targetId": "grc-evidence-1", "payload": {"answer": []}},
    )
    assert invalid.status_code == 422


def test_attempt_cannot_be_read_by_another_user():
    started = client.post("/api/attempts", headers=HEADERS, json={"scenarioSlug": "governance-risk-compliance"})
    attempt_id = started.json()["id"]
    other_user_headers = {**HEADERS, "X-Authenticated-User-Id": "another-user"}
    response = client.get(f"/api/attempts/{attempt_id}", headers=other_user_headers)
    assert response.status_code == 404


def test_audit_event_recording():
    started = client.post("/api/attempts", headers=HEADERS, json={"scenarioSlug": "governance-risk-compliance"})
    attempt_id = started.json()["id"]
    r = client.post(f"/api/attempts/{attempt_id}/audit", headers=HEADERS, json={"eventType": "tab_hidden", "payload": {"ts": 1234}})
    assert r.status_code == 201
    r2 = client.get(f"/api/attempts/{attempt_id}/audit", headers=HEADERS)
    assert r2.status_code == 200
    assert len(r2.json()["events"]) == 1

def test_user_profile_operations():
    r = client.get("/api/users/profile", headers=HEADERS)
    assert r.status_code == 200
    r2 = client.patch("/api/users/profile", headers=HEADERS, json={"displayName": "Test Candidate"})
    assert r2.status_code == 200
    assert r2.json()["displayName"] == "Test Candidate"


def test_dashboard_performance_trend():
    trend_headers = {**HEADERS, "X-Authenticated-User-Id": "trend-user"}
    started = client.post("/api/attempts", headers=trend_headers, json={"scenarioSlug": "governance-risk-compliance"})
    assert started.status_code == 201
    attempt_id = started.json()["id"]
    submitted = client.post(f"/api/attempts/{attempt_id}/submit", headers=trend_headers)
    assert submitted.status_code == 200

    dash = client.get("/api/dashboard", headers=trend_headers)
    assert dash.status_code == 200
    payload = dash.json()
    assert payload["completed"] == 1
    assert len(payload["performanceTrend"]) == 1
    point = payload["performanceTrend"][0]
    assert point["attemptId"] == attempt_id
    assert point["function"] == "GOVERN"
    assert "score" in point and "evidence" in point and "risk" in point and "communication" in point


def test_enterprise_profile_export_and_deletion():
    enterprise_headers = {**HEADERS, "X-Authenticated-User-Id": "enterprise-user"}
    updated = client.patch(
        "/api/users/profile",
        headers=enterprise_headers,
        json={
            "displayName": "Aadithya Vimal",
            "avatarUrl": "data:image/png;base64,iVBORw0KGgo=",
            "jobTitle": "Security Lead",
            "department": "SecOps",
            "organization": "Vivoki",
            "timezone": "Asia/Kolkata",
            "locale": "en-IN",
            "bio": "Cybersecurity operations",
            "preferences": {"compactDensity": True, "securityAlerts": True},
        },
    )
    assert updated.status_code == 200
    body = updated.json()
    assert body["jobTitle"] == "Security Lead"
    assert body["avatarUrl"] == "data:image/png;base64,iVBORw0KGgo="

    bad_avatar = client.patch(
        "/api/users/profile",
        headers=enterprise_headers,
        json={"avatarUrl": "data:image/svg+xml;base64,PHN2Zz4="},
    )
    assert bad_avatar.status_code == 422

    started = client.post("/api/attempts", headers=enterprise_headers, json={"scenarioSlug": "governance-risk-compliance"})
    attempt_id = started.json()["id"]
    client.post(f"/api/attempts/{attempt_id}/audit", headers=enterprise_headers, json={"eventType": "window_blur", "payload": {}})

    exported = client.get("/api/users/export", headers=enterprise_headers)
    assert exported.status_code == 200
    export_json = exported.json()
    assert export_json["profile"]["displayName"] == "Aadithya Vimal"
    assert len(export_json["attempts"]) == 1
    assert len(export_json["attempts"][0]["auditEvents"]) == 1

    deleted = client.delete("/api/users/me", headers=enterprise_headers)
    assert deleted.status_code == 200
    del_json = deleted.json()
    assert del_json["deleted"] is True
    assert del_json["attemptsDeleted"] == 1
    assert del_json["auditEventsDeleted"] == 1
    assert del_json["profileDeleted"] is True

    after = client.get("/api/users/export", headers=enterprise_headers)
    assert after.status_code == 200
    assert after.json()["profile"] is None
    assert after.json()["attempts"] == []


def test_baseline_diagnostic_and_badges():
    diag_headers = {**HEADERS, "X-Authenticated-User-Id": "baseline-user"}
    initial_badges = client.get("/api/badges", headers=diag_headers)
    assert initial_badges.status_code == 200
    b_data = initial_badges.json()
    assert b_data["totalCount"] == 12
    earned_ids = {b["id"] for b in b_data["badges"] if b["earned"]}
    assert "cybersecurity-pioneer" in earned_ids

    q_resp = client.get("/api/users/baseline", headers=diag_headers)
    assert q_resp.status_code == 200
    questions = q_resp.json()["questions"]
    assert len(questions) == 18
    assert "correctIndex" not in questions[0]

    from app.modules.baseline.service import BASELINE_QUESTIONS
    perfect_answers = {q["id"]: q["correctIndex"] for q in BASELINE_QUESTIONS}
    submitted = client.post("/api/users/baseline", headers=diag_headers, json={"answers": perfect_answers})
    assert submitted.status_code == 200
    res = submitted.json()["result"]
    assert res["overallScore"] == 100.0
    assert set(res["domains"].keys()) == {"GOVERN", "IDENTIFY", "PROTECT", "DETECT", "RESPOND", "RECOVER"}

    after_badges = client.get("/api/badges", headers=diag_headers).json()
    after_ids = {b["id"] for b in after_badges["badges"] if b["earned"]}
    assert {"cybersecurity-pioneer", "baseline-calibrated", "evidence-specialist", "risk-strategist", "executive-communicator"}.issubset(after_ids)

    dash = client.get("/api/dashboard", headers=diag_headers).json()
    assert len(dash["wellRoundedness"]) == 6
    assert dash["earnedBadgesCount"] >= 5
    assert len(dash["performanceTrend"]) == 1
    assert dash["performanceTrend"][0]["function"] == "BASELINE"
    assert dash["performanceTrend"][0]["score"] == 100.0


def test_retake_and_attempt_numbering():
    retake_headers = {**HEADERS, "X-Authenticated-User-Id": "retake-user"}
    first = client.post("/api/attempts", headers=retake_headers, json={"scenarioSlug": "governance-risk-compliance"})
    assert first.status_code == 201
    assert first.json()["attemptNumber"] == 1
    first_id = first.json()["id"]
    client.post(f"/api/attempts/{first_id}/submit", headers=retake_headers)

    second = client.post("/api/attempts", headers=retake_headers, json={"scenarioSlug": "governance-risk-compliance"})
    assert second.status_code == 201
    assert second.json()["attemptNumber"] == 2
    second_id = second.json()["id"]
    client.post(f"/api/attempts/{second_id}/submit", headers=retake_headers)

    res1 = client.get(f"/api/results/{first_id}", headers=retake_headers).json()
    res2 = client.get(f"/api/results/{second_id}", headers=retake_headers).json()
    assert res1["attemptNumber"] == 1
    assert res2["attemptNumber"] == 2
