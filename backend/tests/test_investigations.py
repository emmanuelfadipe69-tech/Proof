from fastapi.testclient import TestClient

from app.main import app


def register(client, email):
    response = client.post(
        "/api/auth/register",
        json={"email": email, "password": "correct-horse-battery"},
    )
    assert response.status_code == 201


def create_payload(title="Revenue claim", claim_text="The company generated ten million in revenue."):
    return {"title": title, "claim_text": claim_text, "context": "FY2025"}


def test_owner_can_create_list_and_read_private_investigation(client):
    register(client, "owner@example.com")
    response = client.post("/api/investigations", json=create_payload())
    assert response.status_code == 201
    created = response.json()
    assert created["status"] == "received"
    assert created["visibility"] == "private"
    assert created["submission"]["original_text"] == create_payload()["claim_text"]
    assert len(created["submission"]["content_hash"]) == 64

    listed = client.get("/api/investigations")
    assert listed.status_code == 200
    assert [item["id"] for item in listed.json()] == [created["id"]]

    detail = client.get(f"/api/investigations/{created['id']}")
    assert detail.status_code == 200
    assert detail.json()["submission"]["context"] == "FY2025"


def test_investigation_is_private_to_its_owner(client):
    register(client, "owner@example.com")
    created = client.post("/api/investigations", json=create_payload()).json()

    with TestClient(app) as other_client:
        register(other_client, "other@example.com")
        assert other_client.get(f"/api/investigations/{created['id']}").status_code == 404
        assert other_client.get("/api/investigations").json() == []


def test_submission_requires_authentication_and_valid_claim(client):
    assert client.post("/api/investigations", json=create_payload()).status_code == 401

    register(client, "owner@example.com")
    response = client.post(
        "/api/investigations",
        json={"title": "x", "claim_text": "short"},
    )
    assert response.status_code == 422


def test_optional_context_may_be_blank(client):
    register(client, "owner@example.com")
    payload = create_payload()
    payload["context"] = "   "
    response = client.post("/api/investigations", json=payload)
    assert response.status_code == 201
    assert response.json()["submission"]["context"] is None


def test_missing_investigation_returns_404(client):
    register(client, "owner@example.com")
    assert client.get("/api/investigations/not-a-real-investigation").status_code == 404


def test_private_investigation_endpoints_require_authentication(client):
    assert client.get("/api/investigations").status_code == 401
    assert client.get("/api/investigations/not-a-real-investigation").status_code == 401
