#!/usr/bin/env python3
"""Create a local .env with distinct random secrets without overwriting an existing file."""
from pathlib import Path
import secrets

ROOT = Path(__file__).resolve().parents[1]
EXAMPLE = ROOT / ".env.example"
TARGET = ROOT / ".env"

if TARGET.exists():
    raise SystemExit(".env already exists; leaving it untouched. Edit it manually if needed.")

content = EXAMPLE.read_text(encoding="utf-8")
content = content.replace(
    "replace-with-a-random-secret-at-least-32-characters", secrets.token_urlsafe(48)
)
content = content.replace("replace-with-a-different-random-secret", secrets.token_urlsafe(48))
TARGET.write_text(content, encoding="utf-8")
try:
    TARGET.chmod(0o600)
except OSError:
    pass
print("Created .env with separate cryptographically random secrets.")
print("Review BETTER_AUTH_URL and HTTP_PORT before starting the application.")
