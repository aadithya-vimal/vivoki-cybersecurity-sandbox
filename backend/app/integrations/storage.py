from dataclasses import dataclass
from pathlib import Path
from uuid import uuid4

from app.core.config import settings


@dataclass
class StoredAsset:
    key: str
    backend: str


def store_asset(filename: str, content: bytes, content_type: str) -> StoredAsset:
    """Store an upload locally by default, or in Supabase Storage when configured."""
    safe_suffix = Path(filename).suffix.lower()[:12]
    key = f"evidence/{uuid4().hex}{safe_suffix}"
    if settings.supabase_url and settings.supabase_service_role_key:
        from supabase import create_client

        client = create_client(settings.supabase_url, settings.supabase_service_role_key)
        client.storage.from_(settings.supabase_storage_bucket).upload(
            key, content, file_options={"content-type": content_type, "upsert": "false"}
        )
        return StoredAsset(key=key, backend="supabase")

    root = settings.upload_path.resolve()
    destination = (root / key).resolve()
    if root not in destination.parents:
        raise ValueError("Invalid storage path")
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(content)
    return StoredAsset(key=key, backend="local")
