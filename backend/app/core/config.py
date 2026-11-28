from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Vivoki Cybersecurity Sandbox API"
    environment: str = "development"
    internal_api_key: str = "local-development-only-change-me"
    database_url: str = "sqlite:///./data/assessment.db"
    scenario_dir: str | None = None
    upload_dir: str = "./data/uploads"
    supabase_url: str | None = None
    supabase_service_role_key: str | None = None
    supabase_storage_bucket: str = "assessment-assets"
    cors_origins: str = "http://localhost:3000,http://localhost:8080"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def scenarios_path(self) -> Path:
        if self.scenario_dir:
            return Path(self.scenario_dir)
        return Path(__file__).resolve().parents[3] / "scenarios"

    @property
    def upload_path(self) -> Path:
        return Path(self.upload_dir)


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
