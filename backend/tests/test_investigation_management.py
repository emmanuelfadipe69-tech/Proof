from fastapi.testclient import TestClient

from app.main import app


PASSWORD = "correct-horse-battery"


def register(client, email):
    response = client.post(
        "/api/auth/register", json={"email": email, "password": PASSWORD}
    )
    assert response.status_code == 201


def create(client, title="Revenue claim", claim_text="The company generated ten million in revenue.", context="FY2025"):
    response = client.post(
        "/api/investigations",
        json={"title": title, "claim_text": claim_text, "context": context},
    )
    assert response.status_code == 201
    return response.json()


def test_owner_can_edit_claim_and_context_without_changing_creation_dates(client):
    register(client, "owner@example.com")
    created = create(client)

    response = client.patch(
        f"/api/investigations/{created['id']}",
        json={
            "title": "Updated revenue claim",
            "claim_text": "The company generated twelve million in revenue.",
            "context": "Updated context",
        },
    )
    assert response.status_code == 200
    updated = response.json()
    assert updated["title"] == "Updated revenue claim"
    assert updated["submission"]["original_text"] == "The company generated twelve million in revenue."
    assert updated["submission"]["context"] == "Updated context"
    assert updated["created_at"] == created["created_at"]
    assert updated["submission"]["created_at"] == created["submission"]["created_at"]
    assert updated["submission"]["content_hash"] != created["submission"]["content_hash"]

    cleared = client.patch(
        f"/api/investigations/{created['id']}", json={"context": None}
    )
    assert cleared.status_code == 200
    assert cleared.json()["submission"]["context"] is None


def test_status_is_manual_validated_and_does_not_start_research(client):
    register(client, "owner@example.com")
    created = create(client)

    for value in ("clarifying", "researching", "under_review", "completed", "received"):
        response = client.patch(
            f"/api/investigations/{created['id']}/status", json={"status": value}
        )
        assert response.status_code == 200
        assert response.json()["status"] == value
        assert response.json()["visibility"] == "private"

    assert client.patch(
        f"/api/investigations/{created['id']}/status", json={"status": "verified"}
    ).status_code == 422


def test_notes_are_private_timestamped_and_ordered(client):
    register(client, "owner@example.com")
    created = create(client)

    first = client.post(
        f"/api/investigations/{created['id']}/notes", json={"body": "Check the reporting period."}
    )
    second = client.post(
        f"/api/investigations/{created['id']}/notes", json={"body": "Request the source document."}
    )
    assert first.status_code == 201
    assert second.status_code == 201
    assert first.json()["created_at"]
    assert first.json()["investigation_id"] == created["id"]

    listed = client.get(f"/api/investigations/{created['id']}/notes")
    assert listed.status_code == 200
    assert [note["body"] for note in listed.json()] == [
        "Check the reporting period.",
        "Request the source document.",
    ]
    assert client.post(
        f"/api/investigations/{created['id']}/notes", json={"body": "   "}
    ).status_code == 422


def test_non_owner_cannot_manage_investigation_or_read_notes(client):
    register(client, "owner@example.com")
    created = create(client)
    client.post(f"/api/investigations/{created['id']}/notes", json={"body": "Private note"})

    with TestClient(app) as other_client:
        register(other_client, "other@example.com")
        assert other_client.patch(
            f"/api/investigations/{created['id']}", json={"title": "Stolen title"}
        ).status_code == 404
        assert other_client.patch(
            f"/api/investigations/{created['id']}/status", json={"status": "completed"}
        ).status_code == 404
        assert other_client.get(
            f"/api/investigations/{created['id']}/notes"
        ).status_code == 404
        assert other_client.post(
            f"/api/investigations/{created['id']}/notes", json={"body": "Intrusion"}
        ).status_code == 404
        assert other_client.delete(f"/api/investigations/{created['id']}").status_code == 404

    assert client.get(f"/api/investigations/{created['id']}").status_code == 200
    assert len(client.get(f"/api/investigations/{created['id']}/notes").json()) == 1


def test_delete_requires_owner_and_removes_notes(client):
    register(client, "owner@example.com")
    created = create(client)
    client.post(f"/api/investigations/{created['id']}/notes", json={"body": "Private note"})

    assert client.delete(f"/api/investigations/{created['id']}").status_code == 204
    assert client.get(f"/api/investigations/{created['id']}").status_code == 404
    assert client.get(f"/api/investigations/{created['id']}/notes").status_code == 404
    assert client.get("/api/investigations").json() == []


def test_management_endpoints_require_authentication(client):
    register(client, "owner@example.com")
    created = create(client)
    client.post("/api/auth/logout")

    assert client.patch(
        f"/api/investigations/{created['id']}", json={"title": "No access"}
    ).status_code == 401
    assert client.patch(
        f"/api/investigations/{created['id']}/status", json={"status": "completed"}
    ).status_code == 401
    assert client.delete(f"/api/investigations/{created['id']}").status_code == 401
    assert client.get(f"/api/investigations/{created['id']}/notes").status_code == 401
    assert client.post(
        f"/api/investigations/{created['id']}/notes", json={"body": "No access"}
    ).status_code == 401


def test_search_filter_and_sort_use_saved_records(client):
    register(client, "owner@example.com")
    alpha = create(client, title="Alpha title", claim_text="An alpha claim about revenue.")
    beta = create(client, title="Beta title", claim_text="A claim containing a unique needle.")
    gamma = create(client, title="Gamma title", claim_text="Another claim about expenses.")
    client.patch(f"/api/investigations/{beta['id']}/status", json={"status": "clarifying"})

    by_title = client.get("/api/investigations", params={"search": "Alpha"})
    assert by_title.status_code == 200
    assert [item["id"] for item in by_title.json()] == [alpha["id"]]

    by_content = client.get("/api/investigations", params={"search": "needle"})
    assert [item["id"] for item in by_content.json()] == [beta["id"]]

    filtered = client.get("/api/investigations", params={"status": "clarifying"})
    assert [item["id"] for item in filtered.json()] == [beta["id"]]

    newest = client.get("/api/investigations", params={"sort": "newest"}).json()
    oldest = client.get("/api/investigations", params={"sort": "oldest"}).json()
    assert {item["id"] for item in newest} == {alpha["id"], beta["id"], gamma["id"]}
    assert [item["id"] for item in oldest] == list(reversed([item["id"] for item in newest]))

    assert client.get("/api/investigations", params={"status": "verified"}).status_code == 422
    assert client.get("/api/investigations", params={"sort": "random"}).status_code == 422
    assert client.patch(f"/api/investigations/{alpha['id']}", json={}).status_code == 422
