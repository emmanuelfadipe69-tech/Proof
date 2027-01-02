import os
from dataclasses import dataclass, field
from pathlib import Path

from dotenv import load_dotenv


ROOT_DIR = Path(__file__).resolve().parents[2]
load_dotenv(ROOT_DIR / ".env", override=False)
load_dotenv(ROOT_DIR / "backend" / ".env", override=False)


def _boolean_env(name: str, default: bool) -> bool:
    value = os.getenv(name)
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def _id_list_env(name: str) -> tuple[str, ...]:
    return tuple(
        value.strip().lower()
        for value in os.getenv(name, "").split(",")
        if value.strip()
    )


@dataclass(frozen=True)
class Settings:
    database_url: str
    secret_key: str
    cors_origins: tuple[str, ...]
    session_https_only: bool
    supabase_url: str | None = None
    supabase_key: str | None = field(default=None, repr=False)
    anthropic_api_key: str | None = field(default=None, repr=False)
    claude_model: str | None = None
    firecrawl_api_key: str | None = field(default=None, repr=False)
    gemini_api_key: str | None = field(default=None, repr=False)
    gemini_model: str | None = None
    gemini_enabled: bool = False
    gemini_eligibility_confirmed: bool = False
    ai_admin_user_ids: tuple[str, ...] = field(default=(), repr=False)


def get_settings() -> Settings:
    secret_key = os.getenv("SECRET_KEY", "").strip()
    if len(secret_key) < 32:
        raise RuntimeError("SECRET_KEY must be set to a random value of at least 32 characters")

    database_url = os.getenv("DATABASE_URL", "").strip()
    if not database_url:
        raise RuntimeError("DATABASE_URL must be set to a PostgreSQL connection URL")
    if not database_url.startswith("postgresql+psycopg://"):
        raise RuntimeError("DATABASE_URL must use the postgresql+psycopg PostgreSQL driver")

    origins = os.getenv(
        "CORS_ORIGINS",
        "http://127.0.0.1:5173,http://localhost:5173",
    )
    return Settings(
        database_url=database_url,
        secret_key=secret_key,
        cors_origins=tuple(origin.strip() for origin in origins.split(",") if origin.strip()),
        session_https_only=_boolean_env("SESSION_HTTPS_ONLY", False),
        supabase_url=os.getenv("SUPABASE_URL", "").strip() or None,
        supabase_key=os.getenv("SUPABASE_KEY", "").strip() or None,
        anthropic_api_key=os.getenv("ANTHROPIC_API_KEY", "").strip() or None,
        claude_model=os.getenv("CLAUDE_MODEL", "").strip() or None,
        firecrawl_api_key=os.getenv("FIRECRAWL_API_KEY", "").strip() or None,
        gemini_api_key=os.getenv("GEMINI_API_KEY", "").strip() or None,
        gemini_model=os.getenv("GEMINI_MODEL", "").strip() or None,
        gemini_enabled=_boolean_env("GEMINI_ENABLED", False),
        gemini_eligibility_confirmed=_boolean_env("GEMINI_ELIGIBILITY_CONFIRMED", False),
        ai_admin_user_ids=_id_list_env("AI_ADMIN_USER_IDS"),
    )


settings = get_settings()
