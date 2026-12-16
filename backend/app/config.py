from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime configuration. All values can be overridden with SAGRAM_* env vars."""

    model_config = SettingsConfigDict(
        env_prefix="SAGRAM_",
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Sangram Automobiles API"
    environment: str = "development"
    database_url: str = (
        "postgresql+psycopg://sangram:sangram_dev_password@127.0.0.1:55432/sangram"
    )

    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    auto_seed: bool = True

    upload_dir: str = "uploads"
    max_upload_bytes: int = 5 * 1024 * 1024

    rate_limit_enabled: bool = True
    enquiry_rate_limit: int = 6
    enquiry_rate_window_seconds: int = 600
    duplicate_window_seconds: int = 300

    ip_hash_secret: str = "dev-only-ip-hash-secret-change-in-production"

    vercel_blob_token: str | None = None

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def use_vercel_blob(self) -> bool:
        return self.vercel_blob_token is not None and self.environment == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()