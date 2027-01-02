from dataclasses import dataclass, field

from ..config import settings
from .exceptions import (
    ProviderDisabled,
    ProviderMissingCredentials,
    ProviderNotConfigured,
    ProviderNotEligible,
)


DEFAULT_TIMEOUT_SECONDS = 20.0
DEFAULT_MAX_RETRIES = 2


@dataclass(frozen=True)
class ProviderConfig:
    name: str
    api_key: str | None = field(default=None, repr=False)
    model: str | None = None
    enabled: bool = True
    eligibility_confirmed: bool = True
    timeout_seconds: float = DEFAULT_TIMEOUT_SECONDS
    max_retries: int = DEFAULT_MAX_RETRIES


def get_provider_config(name: str, settings_obj=None) -> ProviderConfig:
    config = settings_obj or settings
    if name == "claude":
        return ProviderConfig(
            name=name,
            api_key=getattr(config, "anthropic_api_key", None),
            model=getattr(config, "claude_model", None),
        )
    if name == "firecrawl":
        return ProviderConfig(
            name=name,
            api_key=getattr(config, "firecrawl_api_key", None),
        )
    if name == "gemini":
        return ProviderConfig(
            name=name,
            api_key=getattr(config, "gemini_api_key", None),
            model=getattr(config, "gemini_model", None),
            enabled=getattr(config, "gemini_enabled", False),
            eligibility_confirmed=getattr(config, "gemini_eligibility_confirmed", False),
        )
    raise ValueError(f"Unknown provider: {name}")


def configuration_state(config: ProviderConfig) -> str:
    if config.name == "gemini":
        if not config.enabled:
            return "disabled"
        if not config.eligibility_confirmed:
            return "not_eligible"
    if not config.api_key and not config.model:
        return "not_configured"
    if not config.api_key:
        return "missing_credentials"
    if config.name in {"claude", "gemini"} and not config.model:
        return "not_configured"
    return "ready"


def ensure_provider_ready(config: ProviderConfig) -> ProviderConfig:
    state = configuration_state(config)
    if state == "ready":
        return config
    if state == "disabled":
        raise ProviderDisabled(provider=config.name)
    if state == "not_eligible":
        raise ProviderNotEligible(provider=config.name)
    if state == "missing_credentials":
        raise ProviderMissingCredentials(provider=config.name)
    raise ProviderNotConfigured(provider=config.name)


def provider_is_configured(config: ProviderConfig) -> bool:
    return bool(config.api_key and (config.name == "firecrawl" or config.model))
