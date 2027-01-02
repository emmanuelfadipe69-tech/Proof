import ipaddress
import logging
import time
from datetime import datetime, timezone
from typing import Callable, TypeVar
from urllib.parse import urlsplit, urlunsplit

from pydantic import ValidationError

from ..exceptions import (
    ProviderAuthenticationError,
    ProviderError,
    ProviderQuotaError,
    ProviderRateLimitError,
    ProviderResponseError,
    ProviderTimeoutError,
    ProviderUnavailableError,
)


T = TypeVar("T")
logger = logging.getLogger("proof.ai")


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def log_provider_event(event: str, provider: str, **metadata: object) -> None:
    safe_metadata = {
        key: value
        for key, value in metadata.items()
        if key in {"status_code", "error_code", "attempt", "retry_after", "operation"}
    }
    logger.info(
        "Proof AI provider event",
        extra={"event": event, "provider": provider, "metadata": safe_metadata},
    )


def _status_code(error: Exception) -> int | None:
    response = getattr(error, "response", None)
    value = (
        getattr(error, "status_code", None)
        or getattr(error, "status", None)
        or getattr(error, "code", None)
        or getattr(response, "status_code", None)
    )
    if isinstance(value, str) and value.isdigit():
        value = int(value)
    return value if isinstance(value, int) else None


def _retry_after(error: Exception) -> float | None:
    response = getattr(error, "response", None)
    headers = getattr(error, "headers", None) or getattr(response, "headers", None) or {}
    value = headers.get("retry-after") or headers.get("Retry-After")
    if value is None:
        return None
    try:
        return max(0.0, float(value))
    except (TypeError, ValueError):
        return None


def map_provider_exception(provider: str, error: Exception) -> ProviderError:
    if isinstance(error, ProviderError):
        return error

    status = _status_code(error)
    name = type(error).__name__.lower()
    text = str(error).lower()
    retry_after = _retry_after(error)
    quota_signal = any(
        term in text
        for term in ("quota", "insufficient_quota", "billing", "payment required", "credits")
    )

    if status in {401, 403} and not quota_signal:
        return ProviderAuthenticationError(provider=provider)
    if status == 402 or (status in {403, 429} and quota_signal):
        return ProviderQuotaError(provider=provider)
    if status == 429 or "ratelimit" in name or "rate_limit" in name:
        return ProviderRateLimitError(provider=provider, retry_after=retry_after)
    if (
        status in {408, 504}
        or "timeout" in name
        or "deadline" in name
        or isinstance(error, TimeoutError)
    ):
        return ProviderTimeoutError(provider=provider)
    if status is not None and status >= 500:
        return ProviderUnavailableError(provider=provider)
    if status in {400, 422} or isinstance(error, (ValidationError, ValueError)):
        return ProviderResponseError(provider=provider)
    return ProviderUnavailableError(provider=provider)


def run_with_retries(
    operation: Callable[[], T],
    *,
    provider: str,
    max_retries: int = 2,
) -> T:
    attempt = 0
    retries = max(0, max_retries)
    while True:
        try:
            return operation()
        except Exception as error:
            mapped = map_provider_exception(provider, error)
            log_provider_event(
                "provider_request_failed",
                provider,
                status_code=_status_code(error),
                error_code=mapped.code,
                attempt=attempt + 1,
            )
            if not mapped.retryable or attempt >= retries:
                raise mapped from error
            delay = min(max(mapped.retry_after or 0.25 * (2**attempt), 0.0), 5.0)
            log_provider_event(
                "provider_retry_scheduled",
                provider,
                attempt=attempt + 1,
                retry_after=delay,
            )
            time.sleep(delay)
            attempt += 1


def validate_http_url(value: str) -> str:
    if not isinstance(value, str) or not value or len(value) > 2048:
        raise ValueError("A valid HTTP or HTTPS URL is required")
    if any(ord(character) < 32 for character in value):
        raise ValueError("The URL contains invalid characters")
    parsed = urlsplit(value)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        raise ValueError("Only HTTP and HTTPS URLs are supported")
    if parsed.username or parsed.password:
        raise ValueError("URLs cannot contain credentials")
    hostname = parsed.hostname.lower().rstrip(".")
    if hostname == "localhost" or hostname.endswith((".localhost", ".local", ".internal")):
        raise ValueError("Local or internal URLs are not allowed")
    try:
        address = ipaddress.ip_address(hostname)
    except ValueError:
        return value
    if not address.is_global:
        raise ValueError("Private or non-public URLs are not allowed")
    return value


def source_key(url: str) -> str:
    parsed = urlsplit(url)
    hostname = (parsed.hostname or "").lower()
    port = parsed.port
    if port and not ((parsed.scheme == "http" and port == 80) or (parsed.scheme == "https" and port == 443)):
        hostname = f"{hostname}:{port}"
    path = parsed.path.rstrip("/") or "/"
    return urlunsplit((parsed.scheme.lower(), hostname, path, parsed.query, ""))


def deduplicate_sources(sources: list[T]) -> list[T]:
    seen: set[str] = set()
    result: list[T] = []
    for source in sources:
        url = source.url if hasattr(source, "url") else source["url"]
        key = source_key(url)
        if key in seen:
            continue
        seen.add(key)
        result.append(source)
    return result
