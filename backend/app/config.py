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


@dataclass(frozen=True)
class Settings:
    database_url: str
    secret_key: str
    cors_origins: tuple[str, ...]
    session_https_only: bool
    supabase_url: str | None = None
    supabase_key: str | None = field(default=None, repr=False)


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
    )


settings = get_settings()
