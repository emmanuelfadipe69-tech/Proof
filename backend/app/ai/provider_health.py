from threading import RLock

from .exceptions import ProviderError, ProviderResponseError
from .provider_config import configuration_state, provider_is_configured
from .provider_registry import PROVIDER_NAMES, ProviderRegistry, registry
from .providers.base import map_provider_exception, utc_now
from .schemas import ProviderErrorOut, ProviderStatusOut, ProviderTestOut


_STATUS_MESSAGES = {
    "not_configured": "Provider is not configured.",
    "missing_credentials": "Provider credentials are missing.",
    "disabled": "Provider is disabled.",
    "not_eligible": "Provider eligibility has not been confirmed.",
    "ready": "Configured. Run a connectivity test to confirm access.",
    "connected": "Connectivity confirmed by a provider request.",
    "authentication_failed": "Provider authentication failed.",
    "quota_exceeded": "Provider quota or billing limit was reached.",
    "rate_limited": "Provider rate limit was reached.",
    "unavailable": "Provider is unavailable.",
    "invalid_response": "Provider returned an invalid response.",
}

_ERROR_STATUSES = {
    "not_configured": "not_configured",
    "missing_credentials": "missing_credentials",
    "disabled": "disabled",
    "not_eligible": "not_eligible",
    "authentication_failed": "authentication_failed",
    "quota_exceeded": "quota_exceeded",
    "rate_limited": "rate_limited",
    "timeout": "unavailable",
    "provider_unavailable": "unavailable",
    "invalid_response": "invalid_response",
}


def _safe_metadata(metadata: dict[str, object]) -> tuple[dict, dict, str | None]:
    usage_value = metadata.get("usage", {})
    execution_value = metadata.get("execution", {})
    usage = (
        {
            str(key): value
            for key, value in usage_value.items()
            if isinstance(value, (str, int, float, bool))
        }
        if isinstance(usage_value, dict)
        else {}
    )
    execution = (
        {
            str(key): value
            for key, value in execution_value.items()
            if isinstance(value, (str, int, float, bool))
        }
        if isinstance(execution_value, dict)
        else {}
    )
    model = metadata.get("model")
    return usage, execution, model if isinstance(model, str) else None


class ProviderHealth:
    def __init__(self, provider_registry: ProviderRegistry = registry) -> None:
        self.registry = provider_registry
        self._lock = RLock()
        self._records = {
            name: {
                "status": configuration_state(provider_registry.get_config(name)),
                "last_checked_at": None,
                "last_error": None,
            }
            for name in PROVIDER_NAMES
        }

    def list_status(self, *, administrator: bool = False) -> list[ProviderStatusOut]:
        result = []
        with self._lock:
            records = {name: dict(record) for name, record in self._records.items()}
        for name in PROVIDER_NAMES:
            config = self.registry.get_config(name)
            record = records[name]
            status = record["status"]
            last_error = record["last_error"]
            message = _STATUS_MESSAGES.get(status, _STATUS_MESSAGES["unavailable"])
            if last_error and status != "ready":
                message = last_error.get("message", message)
            result.append(
                ProviderStatusOut(
                    provider=name,
                    status=status,
                    configured=provider_is_configured(config),
                    enabled=config.enabled,
                    eligible=config.eligibility_confirmed,
                    can_test=administrator and configuration_state(config) == "ready",
                    model=config.model,
                    message=message,
                    last_checked_at=record["last_checked_at"],
                    last_error=ProviderErrorOut(**last_error) if last_error else None,
                )
            )
        return result

    def _record_failure(self, name: str, error: ProviderError) -> None:
        with self._lock:
            self._records[name] = {
                "status": _ERROR_STATUSES.get(error.code, "unavailable"),
                "last_checked_at": utc_now(),
                "last_error": error.as_dict(),
            }

    def test_provider(self, name: str) -> ProviderTestOut:
        if name not in PROVIDER_NAMES:
            raise ValueError(f"Unknown provider: {name}")
        provider = self.registry.get_provider(name)
        try:
            metadata = provider.check_connection()
        except ProviderError as error:
            self._record_failure(name, error)
            raise
        except Exception as error:
            mapped = map_provider_exception(name, error)
            self._record_failure(name, mapped)
            raise mapped from error

        if not isinstance(metadata, dict):
            error = ProviderResponseError(provider=name)
            self._record_failure(name, error)
            raise error

        usage, execution, response_model = _safe_metadata(metadata)
        config = self.registry.get_config(name)
        checked_at = utc_now()
        with self._lock:
            self._records[name] = {
                "status": "connected",
                "last_checked_at": checked_at,
                "last_error": None,
            }
        return ProviderTestOut(
            provider=name,
            status="connected",
            connected=True,
            message=_STATUS_MESSAGES["connected"],
            model=response_model or config.model,
            usage=usage,
            execution=execution,
            checked_at=checked_at,
        )


provider_health = ProviderHealth()
