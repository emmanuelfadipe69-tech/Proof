from fastapi.testclient import TestClient

from app.db import SessionLocal
from app.main import app
from app.models import Evidence


PASSWORD = "correct-horse-battery"


def register(client, email):
    response = client.post(
        "/api/auth/register", json={"email": email, "password": PASSWORD}
    )
    assert response.status_code == 201


def create_investigation(client, title="Evidence test investigation"):
    response = client.post(
        "/api/investigations",
        json={
            "title": title,
            "claim_text": "A claim used to test persistent evidence management.",
            "context": "Evidence test context",
        },
    )
    assert response.status_code == 201
    return response.json()


def evidence_payload(**overrides):
    payload = {
        "title": "Example evidence",
        "publisher": "Example Publisher",
        "source_url": "https://example.com/report",
        "publication_date": "2025-01-31",
        "excerpt": "A relevant quotation from the source.",
        "summary": "A summary of the relevant information.",
        "classification": "supports",
        "reliability_assessment": "Primary source with a clear methodology.",
        "private_notes": "Private follow-up note.",
        "origin": "manual",
    }
    payload.update(overrides)
    return payload


def create_evidence(client, investigation_id, **overrides):
    response = client.post(
        f"/api/investigations/{investigation_id}/evidence",
        json=evidence_payload(**overrides),
    )
    assert response.status_code == 201, response.text
    return response.json()


def test_evidence_crud_defaults_and_persistence_across_login(client):
    register(client, "owner@example.com")
    investigation = create_investigation(client)
    created = create_evidence(client, investigation["id"])

    assert created["investigation_id"] == investigation["id"]
    assert created["title"] == "Example evidence"
    assert created["publisher"] == "Example Publisher"
    assert created["source_url"] == "https://example.com/report"
    assert created["publication_date"] == "2025-01-31"
    assert created["classification"] == "supports"
    assert created["verification_status"] == "not_reviewed"
    assert created["origin"] == "manual"
    assert created["created_at"] and created["updated_at"]

    detail = client.get(
        f"/api/investigations/{investigation['id']}/evidence/{created['id']}"
    )
    assert detail.status_code == 200
    assert detail.json()["excerpt"] == "A relevant quotation from the source."

    updated = client.patch(
        f"/api/investigations/{investigation['id']}/evidence/{created['id']}",
        json={
            "classification": "contradicts",
            "verification_status": "pending_verification",
            "private_notes": "Updated private note",
            "summary": "Updated evidence summary",
        },
    )
    assert updated.status_code == 200
    assert updated.json()["classification"] == "contradicts"
    assert updated.json()["verification_status"] == "pending_verification"
    assert updated.json()["private_notes"] == "Updated private note"
    assert updated.json()["created_at"] == created["created_at"]

    assert client.post("/api/auth/logout").status_code == 204
    assert client.post(
        "/api/auth/login",
        json={"email": "owner@example.com", "password": PASSWORD},
    ).status_code == 200
    persisted = client.get(
        f"/api/investigations/{investigation['id']}/evidence/{created['id']}"
    )
    assert persisted.status_code == 200
    assert persisted.json()["summary"] == "Updated evidence summary"

    assert client.delete(
        f"/api/investigations/{investigation['id']}/evidence/{created['id']}"
    ).status_code == 204
    assert client.get(
        f"/api/investigations/{investigation['id']}/evidence/{created['id']}"
    ).status_code == 404
    assert client.get(f"/api/investigations/{investigation['id']}/evidence").json() == []


def test_evidence_ownership_is_enforced_for_every_operation(client):
    register(client, "owner@example.com")
    investigation = create_investigation(client)
    evidence = create_evidence(client, investigation["id"])
    base = f"/api/investigations/{investigation['id']}/evidence"

    with TestClient(app) as other_client:
        register(other_client, "other@example.com")
        assert other_client.get(base).status_code == 404
        assert other_client.post(base, json=evidence_payload()).status_code == 404
        assert other_client.get(f"{base}/{evidence['id']}").status_code == 404
        assert other_client.patch(
            f"{base}/{evidence['id']}", json={"title": "Changed by another user"}
        ).status_code == 404
        assert other_client.delete(f"{base}/{evidence['id']}").status_code == 404

    assert client.get(f"{base}/{evidence['id']}").status_code == 200
    assert len(client.get(base).json()) == 1


def test_evidence_search_classification_verification_and_sort(client):
    register(client, "owner@example.com")
    investigation = create_investigation(client)
    first = create_evidence(client, investigation["id"])
    second = create_evidence(
        client,
        investigation["id"],
        title="Contradictory report",
        publisher="Independent Publisher",
        source_url="https://example.org/contradictory-report",
        classification="contradicts",
        verification_status="verified",
        origin="firecrawl",
    )
    third = create_evidence(
        client,
        investigation["id"],
        title="Contextual dataset",
        publisher="Data Publisher",
        source_url="https://example.net/context",
        classification="context",
        verification_status="rejected",
    )
    base = f"/api/investigations/{investigation['id']}/evidence"

    by_title = client.get(base, params={"search": "Contradictory"})
    assert [item["id"] for item in by_title.json()] == [second["id"]]
    by_publisher = client.get(base, params={"search": "Data Publisher"})
    assert [item["id"] for item in by_publisher.json()] == [third["id"]]
    by_classification = client.get(base, params={"classification": "context"})
    assert [item["id"] for item in by_classification.json()] == [third["id"]]
    by_verification = client.get(
        base, params={"verification_status": "pending_verification"}
    )
    assert by_verification.json() == []
    verified = client.get(base, params={"verification_status": "verified"})
    assert [item["id"] for item in verified.json()] == [second["id"]]
    assert second["origin"] == "firecrawl"
    assert second["verification_status"] == "verified"

    newest = client.get(base, params={"sort": "newest"}).json()
    oldest = client.get(base, params={"sort": "oldest"}).json()
    assert {item["id"] for item in newest} == {first["id"], second["id"], third["id"]}
    assert [item["id"] for item in oldest] == list(reversed([item["id"] for item in newest]))
    assert client.get(base, params={"classification": "invalid"}).status_code == 422
    assert client.get(base, params={"verification_status": "invalid"}).status_code == 422
    assert client.get(base, params={"sort": "random"}).status_code == 422


def test_evidence_validation_and_duplicate_source_prevention(client):
    register(client, "owner@example.com")
    investigation = create_investigation(client)
    base = f"/api/investigations/{investigation['id']}/evidence"

    for invalid_url in (
        "not-a-url",
        "javascript:alert(1)",
        "ftp://example.com/report",
        "https://user:pass@example.com/report",
    ):
        response = client.post(base, json=evidence_payload(source_url=invalid_url))
        assert response.status_code == 422, invalid_url
    assert client.post(base, json=evidence_payload(publication_date="not-a-date")).status_code == 422
    assert client.post(base, json=evidence_payload(publication_date="2025-13-40")).status_code == 422
    assert client.post(base, json=evidence_payload(title="   ")).status_code == 422
    assert client.post(base, json=evidence_payload(classification="invalid")).status_code == 422
    assert client.post(base, json=evidence_payload(verification_status="invalid")).status_code == 422
    assert client.post(base, json=evidence_payload(origin="invalid")).status_code == 422

    created = create_evidence(client, investigation["id"])
    duplicate = client.post(base, json=evidence_payload(title="Duplicate source"))
    assert duplicate.status_code == 409
    assert client.patch(f"{base}/{created['id']}", json={}).status_code == 422

    other_investigation = create_investigation(client, "Separate investigation")
    same_source_elsewhere = client.post(
        f"/api/investigations/{other_investigation['id']}/evidence",
        json=evidence_payload(),
    )
    assert same_source_elsewhere.status_code == 201


def test_evidence_endpoints_require_authentication(client):
    register(client, "owner@example.com")
    investigation = create_investigation(client)
    evidence = create_evidence(client, investigation["id"])
    base = f"/api/investigations/{investigation['id']}/evidence"
    client.post("/api/auth/logout")

    assert client.get(base).status_code == 401
    assert client.post(base, json=evidence_payload()).status_code == 401
    assert client.get(f"{base}/{evidence['id']}").status_code == 401
    assert client.patch(f"{base}/{evidence['id']}", json={"title": "No access"}).status_code == 401
    assert client.delete(f"{base}/{evidence['id']}").status_code == 401


def test_deleting_investigation_cascades_evidence(client):
    register(client, "owner@example.com")
    investigation = create_investigation(client)
    evidence = create_evidence(client, investigation["id"])

    assert client.delete(f"/api/investigations/{investigation['id']}").status_code == 204
    with SessionLocal() as db:
        assert db.get(Evidence, evidence["id"]) is None


def test_optional_metadata_and_normalized_duplicate_urls(client):
    register(client, "owner@example.com")
    investigation = create_investigation(client)
    base = f"/api/investigations/{investigation['id']}/evidence"

    response = client.post(
        base, json={"title": "Minimal source", "source_url": "https://example.com"}
    )
    assert response.status_code == 201
    created = response.json()
    assert created["publication_date"] is None
    assert created["publisher"] is None
    assert created["excerpt"] is None
    assert created["summary"] is None
    assert created["classification"] == "unverified"
    assert created["verification_status"] == "not_reviewed"

    duplicate = client.post(
        base, json={"title": "Same normalized source", "source_url": "https://example.com/"}
    )
    assert duplicate.status_code == 409
