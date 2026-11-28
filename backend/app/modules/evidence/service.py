"""Evidence-domain validation and storage operations."""

from fastapi import HTTPException

from app.integrations.storage import StoredAsset, store_asset

ALLOWED_UPLOAD_TYPES = {
    "text/plain", "text/markdown", "application/pdf", "image/png", "image/jpeg",
    "image/webp", "text/csv",
}
MAX_UPLOAD_BYTES = 10 * 1024 * 1024


def require_evidence(scenario: dict, evidence_id: str | None) -> dict:
    evidence = next((item for item in scenario.get("evidence", []) if item["id"] == evidence_id), None)
    if not evidence:
        raise HTTPException(status_code=404, detail="Evidence record not found")
    return evidence


def store_uploaded_evidence(filename: str, content: bytes, content_type: str) -> StoredAsset:
    if content_type not in ALLOWED_UPLOAD_TYPES:
        raise HTTPException(status_code=415, detail="Unsupported asset type")
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Asset exceeds the 10 MB limit")
    try:
        return store_asset(filename, content, content_type)
    except Exception as exc:
        raise HTTPException(status_code=503, detail="Asset storage is unavailable") from exc
