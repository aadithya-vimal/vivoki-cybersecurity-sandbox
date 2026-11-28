import hmac

from fastapi import Header, HTTPException, status

from app.core.config import settings


def require_internal_identity(
    x_internal_api_key: str | None = Header(default=None),
    x_authenticated_user_id: str | None = Header(default=None),
) -> str:
    expected = settings.internal_api_key
    if not x_internal_api_key or not hmac.compare_digest(x_internal_api_key, expected):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid service identity")
    if not x_authenticated_user_id or len(x_authenticated_user_id) > 128:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authenticated user required")
    return x_authenticated_user_id
