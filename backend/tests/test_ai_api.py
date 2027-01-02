from datetime import datetime, timezone
from types import SimpleNamespace

import pytest

from app.ai.exceptions import ProviderDisabled
from app.ai.schemas import ProviderTestOut
from app.routers import ai as ai_router


@pytest.fixture(autouse=True)
def clear_provider_test_attempts():
    ai_router._test_attempts.clear()
    yield
    ai_router._test_attempts.clear()


def register(client, email):
    response = client.post(
        "/api/auth/register",
        json={"email": email, "password": "correct-horse-battery"},
    )
    assert response.status_code == 201, response.text
    return response.json()


def allow_admin(monkeypatch, user_id):
    monkeypatch.setattr(
        "app.ai.permissions.settings",
        SimpleNamespace(ai_admin_user_ids=(user_id,)),
    )


def successful_health():
    class SuccessfulHealth:
        def test_provider(self, name):
            return ProviderTestOut(
                provider=name,
                status="connected",
                connected=True,
                message="Connectivity confirmed by a provider request.",
                model="test-model",
                checked_at=datetime.now(timezone.utc),
            )

    return SuccessfulHealth()


def test_status_requires_authentication_and_does_not_expose_credentials(client):
    assert client.get("/api/ai/providers/status").status_code == 401
    register(client, "provider-viewer@example.com")
    response = client.get("/api/ai/providers/status")
    assert response.status_code == 200
    payload = response.json()
    assert {item["provider"] for item in payload} == {"claude", "firecrawl", "gemini"}
    assert all(item["can_test"] is False for item in payload)
    assert "api_key" not in response.text
    assert "must-not-be-returned" not in response.text


def test_non_admin_cannot_trigger_provider_requests(client, monkeypatch):
    monkeypatch.setattr(
        "app.ai.permissions.settings",
        SimpleNamespace(ai_admin_user_ids=()),
    )
    register(client, "provider-user@example.com")
    called = []

    class UnexpectedHealth:
        def test_provider(self, name):
            called.append(name)
            raise AssertionError("non-admin request must not reach a provider")

    monkeypatch.setattr(ai_router, "provider_health", UnexpectedHealth())
    response = client.post("/api/ai/providers/claude/test")
    assert response.status_code == 403
    assert called == []


def test_admin_connectivity_test_uses_existing_user_id(client, monkeypatch):
    user = register(client, "provider-admin@example.com")
    allow_admin(monkeypatch, user["id"])
    monkeypatch.setattr(ai_router, "provider_health", successful_health())
    response = client.post("/api/ai/providers/claude/test")
    assert response.status_code == 200, response.text
    assert response.json()["connected"] is True
    assert response.json()["provider"] == "claude"


def test_provider_errors_are_returned_as_structured_errors(client, monkeypatch):
    user = register(client, "provider-admin-errors@example.com")
    allow_admin(monkeypatch, user["id"])

    class DisabledHealth:
        def test_provider(self, name):
            raise ProviderDisabled(provider=name)

    monkeypatch.setattr(ai_router, "provider_health", DisabledHealth())
    response = client.post("/api/ai/providers/gemini/test")
    assert response.status_code == 403
    assert response.json()["detail"]["code"] == "disabled"


def test_provider_test_rate_limit_is_enforced_per_administrator(client, monkeypatch):
    user = register(client, "provider-admin-limit@example.com")
    allow_admin(monkeypatch, user["id"])
    monkeypatch.setattr(ai_router, "_TEST_MAX_REQUESTS", 2)
    monkeypatch.setattr(ai_router, "provider_health", successful_health())
    for _ in range(2):
        assert client.post("/api/ai/providers/claude/test").status_code == 200
    limited = client.post("/api/ai/providers/claude/test")
    assert limited.status_code == 429
    assert limited.headers["Retry-After"]
