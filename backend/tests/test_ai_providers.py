from types import SimpleNamespace

import pytest

from app.ai.exceptions import (
    ProviderAuthenticationError,
    ProviderDisabled,
    ProviderError,
    ProviderMissingCredentials,
    ProviderNotConfigured,
    ProviderNotEligible,
    ProviderQuotaError,
    ProviderRateLimitError,
    ProviderResponseError,
    ProviderTimeoutError,
)
from app.ai.provider_config import (
    ProviderConfig,
    configuration_state,
    ensure_provider_ready,
    get_provider_config,
)
from app.ai.provider_health import ProviderHealth
from app.ai.provider_registry import ProviderRegistry
from app.ai.providers.base import (
    deduplicate_sources,
    map_provider_exception,
    run_with_retries,
    validate_http_url,
)
from app.ai.providers.claude import ClaudeProvider


def settings_with(**overrides):
    values = {
        "anthropic_api_key": None,
        "claude_model": None,
        "firecrawl_api_key": None,
        "gemini_api_key": None,
        "gemini_model": None,
        "gemini_enabled": False,
        "gemini_eligibility_confirmed": False,
    }
    values.update(overrides)
    return SimpleNamespace(**values)


def ready_settings():
    return settings_with(
        anthropic_api_key="test-claude-key",
        claude_model="claude-test-model",
        firecrawl_api_key="test-firecrawl-key",
        gemini_api_key="test-gemini-key",
        gemini_model="gemini-test-model",
        gemini_enabled=True,
        gemini_eligibility_confirmed=True,
    )


class FakeRegistry:
    def __init__(self, settings_obj, provider=None):
        self.delegate = ProviderRegistry(settings_obj)
        self.provider = provider

    def get_config(self, name):
        return self.delegate.get_config(name)

    def get_provider(self, name):
        return self.provider


class FakeProvider:
    def __init__(self, result=None, error=None):
        self.result = result
        self.error = error
        self.calls = 0

    def check_connection(self):
        self.calls += 1
        if self.error:
            raise self.error
        return self.result or {
            "model": "fake-model",
            "usage": {"input_tokens": 1},
            "execution": {"provider": "claude", "operation": "connectivity"},
            "api_key": "must-not-be-returned",
        }


def test_configuration_states_and_gemini_compliance_gate():
    assert configuration_state(get_provider_config("claude", settings_with())) == "not_configured"
    assert configuration_state(
        get_provider_config("claude", settings_with(anthropic_api_key="key"))
    ) == "not_configured"
    assert configuration_state(
        get_provider_config(
            "claude",
            settings_with(anthropic_api_key="key", claude_model="model"),
        )
    ) == "ready"

    disabled = get_provider_config("gemini", settings_with())
    assert configuration_state(disabled) == "disabled"
    with pytest.raises(ProviderDisabled):
        ensure_provider_ready(disabled)

    not_eligible = get_provider_config(
        "gemini",
        settings_with(
            gemini_api_key="key",
            gemini_model="model",
            gemini_enabled=True,
            gemini_eligibility_confirmed=False,
        ),
    )
    assert configuration_state(not_eligible) == "not_eligible"
    with pytest.raises(ProviderNotEligible):
        ensure_provider_ready(not_eligible)

    ready = get_provider_config(
        "gemini",
        settings_with(
            gemini_api_key="key",
            gemini_model="model",
            gemini_enabled=True,
            gemini_eligibility_confirmed=True,
        ),
    )
    assert configuration_state(ready) == "ready"


def test_missing_credentials_are_distinguished_from_missing_model():
    config = get_provider_config(
        "claude", settings_with(claude_model="model-without-key")
    )
    assert configuration_state(config) == "missing_credentials"
    with pytest.raises(ProviderMissingCredentials):
        ensure_provider_ready(config)
    with pytest.raises(ProviderNotConfigured):
        ensure_provider_ready(ProviderConfig(name="claude"))


def test_registry_constructs_adapters_lazily_without_network_requests(monkeypatch):
    registry = ProviderRegistry(settings_with())
    assert registry._providers == {}

    def unexpected_network_call(name):
        raise AssertionError("status inspection must not construct a provider request")

    monkeypatch.setattr(registry, "get_provider", unexpected_network_call)
    health = ProviderHealth(registry)
    statuses = health.list_status(administrator=True)
    assert [item.provider for item in statuses] == ["claude", "firecrawl", "gemini"]
    assert all(item.status == "not_configured" or item.status == "disabled" for item in statuses)
    assert registry._providers == {}


def test_health_success_returns_safe_metadata_and_connected_status():
    provider = FakeProvider()
    health = ProviderHealth(FakeRegistry(ready_settings(), provider))
    result = health.test_provider("claude")
    assert result.connected is True
    assert result.status == "connected"
    assert result.usage == {"input_tokens": 1}
    assert "must-not-be-returned" not in result.model_dump_json()
    statuses = health.list_status(administrator=True)
    claude = next(item for item in statuses if item.provider == "claude")
    assert claude.status == "connected"
    assert claude.last_error is None
    assert "must-not-be-return" not in claude.model_dump_json()


def test_health_failures_are_structured_and_redacted():
    secret = "do-not-expose-this-provider-error"
    provider = FakeProvider(error=RuntimeError(secret))
    health = ProviderHealth(FakeRegistry(ready_settings(), provider))
    with pytest.raises(ProviderError) as caught:
        health.test_provider("claude")
    assert caught.value.code == "provider_unavailable"
    assert secret not in str(caught.value)
    status = next(
        item for item in health.list_status() if item.provider == "claude"
    )
    assert status.status == "unavailable"
    assert status.last_error.code == "provider_unavailable"
    assert secret not in status.model_dump_json()


def test_malformed_connectivity_metadata_is_a_structured_response_error():
    class MalformedProvider:
        def check_connection(self):
            return None

    health = ProviderHealth(FakeRegistry(ready_settings(), MalformedProvider()))
    with pytest.raises(ProviderResponseError):
        health.test_provider("claude")
    status = next(item for item in health.list_status() if item.provider == "claude")
    assert status.status == "invalid_response"


@pytest.mark.parametrize(
    ("error", "expected_status", "expected_code"),
    [
        (ProviderAuthenticationError(provider="claude"), "authentication_failed", "authentication_failed"),
        (ProviderTimeoutError(provider="claude"), "unavailable", "timeout"),
        (ProviderRateLimitError(provider="claude"), "rate_limited", "rate_limited"),
        (ProviderQuotaError(provider="claude"), "quota_exceeded", "quota_exceeded"),
        (ProviderResponseError(provider="claude"), "invalid_response", "invalid_response"),
    ],
)
def test_provider_error_status_mapping(error, expected_status, expected_code):
    health = ProviderHealth(FakeRegistry(ready_settings(), FakeProvider(error=error)))
    with pytest.raises(ProviderError):
        health.test_provider("claude")
    status = next(item for item in health.list_status() if item.provider == "claude")
    assert status.status == expected_status
    assert status.last_error.code == expected_code


def test_retries_temporary_failures_but_not_authentication_failures(monkeypatch):
    monkeypatch.setattr("app.ai.providers.base.time.sleep", lambda _: None)
    attempts = []

    def temporary_failure():
        attempts.append("temporary")
        if len(attempts) < 3:
            raise ProviderTimeoutError(provider="claude")
        return "ok"

    assert run_with_retries(temporary_failure, provider="claude", max_retries=2) == "ok"
    assert len(attempts) == 3

    auth_attempts = []

    def authentication_failure():
        auth_attempts.append("auth")
        raise ProviderAuthenticationError(provider="claude")

    with pytest.raises(ProviderAuthenticationError):
        run_with_retries(authentication_failure, provider="claude", max_retries=2)
    assert len(auth_attempts) == 1


def test_sdk_error_mapping_and_retry_after_are_preserved():
    class SdkError(Exception):
        status_code = 429
        headers = {"Retry-After": "2"}

    mapped = map_provider_exception("claude", SdkError("rate limit"))
    assert mapped.code == "rate_limited"
    assert mapped.retry_after == 2


def test_invalid_provider_response_is_rejected_without_retry():
    class EmptyMessages:
        def create(self, **kwargs):
            return SimpleNamespace(content=[])

    provider = ClaudeProvider(
        ProviderConfig(
            name="claude",
            api_key="test-key",
            model="test-model",
            max_retries=2,
        )
    )
    provider._client = SimpleNamespace(messages=EmptyMessages())
    with pytest.raises(ProviderResponseError):
        provider.check_connection()


def test_url_validation_and_source_deduplication():
    with pytest.raises(ValueError):
        validate_http_url("http://127.0.0.1/private")
    with pytest.raises(ValueError):
        validate_http_url("https://user:password@example.com/source")
    sources = [
        SimpleNamespace(url="https://example.com/story"),
        SimpleNamespace(url="https://example.com/story#fragment"),
        SimpleNamespace(url="https://example.com/other"),
    ]
    assert len(deduplicate_sources(sources)) == 2
