from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Core
    app_name: str = "NUBA"
    secret_key: str = "change-me-in-production-please-use-a-long-random-value"
    access_token_expire_minutes: int = 60 * 24 * 7  # 7 days

    # Database. On Fly we mount a volume at /data.
    database_url: str = "sqlite:///./nuba.db"

    # Default admin seeded on first boot.
    admin_email: str = "admin@nuba.world"
    admin_password: str = "nuba-admin"
    admin_name: str = "NUBA Concierge"

    # CORS. Comma-separated list of allowed origins. "*" allows all.
    cors_origins: str = "*"

    # SMTP (optional). If unset, emails are logged to the DB only.
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = "NUBA <concierge@nuba.world>"

    # Capacity. When pending requests exceed this, new requests join the waitlist.
    request_capacity: int = 25

    @property
    def cors_list(self) -> list[str]:
        if self.cors_origins.strip() == "*":
            return ["*"]
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
