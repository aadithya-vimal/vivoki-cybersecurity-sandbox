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
