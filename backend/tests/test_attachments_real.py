import os
import uuid

import pytest
from sqlalchemy import select

from app.db import SessionLocal
from app.models import Attachment, Investigation, User
from app.storage_service import SupabaseStorageService, StorageObjectNotFound


pytestmark = pytest.mark.skipif(
    os.getenv("PROOF_REAL_STORAGE_TEST") != "1",
    reason="Set PROOF_REAL_STORAGE_TEST=1 to run against the configured private Supabase bucket",
)


def test_real_supabase_storage_round_trip(client):
    storage = SupabaseStorageService()
    email = f"proof-real-storage-{uuid.uuid4()}@example.com"
    password = "temporary-real-storage-test-password"
    user_id = None
    investigation_id = None
    storage_paths = []

    try:
        response = client.post(
            "/api/auth/register", json={"email": email, "password": password}
        )
        assert response.status_code == 201
        user_id = response.json()["id"]
        response = client.post(
            "/api/investigations",
            json={
                "title": "Real Storage integration verification",
                "claim_text": "This temporary claim tests real private Storage integration.",
            },
        )
        assert response.status_code == 201
        investigation_id = response.json()["id"]
        content = b"%PDF-1.4\nReal Supabase Storage integration test\n"
        response = client.post(
            f"/api/investigations/{investigation_id}/attachments",
            files={"file": ("integration.pdf", content, "application/pdf")},
        )
        assert response.status_code == 201, response.text
        attachment_id = response.json()["id"]
        assert "storage_path" not in response.json()
        with SessionLocal() as db:
            attachment = db.get(Attachment, attachment_id)
            storage_paths = [attachment.storage_path]

        listed = client.get(f"/api/investigations/{investigation_id}/attachments")
        assert listed.status_code == 200
        assert [item["id"] for item in listed.json()] == [attachment_id]
        downloaded = client.get(
            f"/api/investigations/{investigation_id}/attachments/{attachment_id}/download"
        )
        assert downloaded.status_code == 200
        assert downloaded.content == content
        assert client.delete(
            f"/api/investigations/{investigation_id}/attachments/{attachment_id}"
        ).status_code == 204
        with pytest.raises(StorageObjectNotFound):
            storage.download(storage_paths[0])
        assert client.delete(f"/api/investigations/{investigation_id}").status_code == 204
        investigation_id = None
    finally:
        if investigation_id:
            client.delete(f"/api/investigations/{investigation_id}")
        with SessionLocal() as db:
            user = db.get(User, user_id) if user_id else None
            if user is not None:
                investigations = db.scalars(
                    select(Investigation).where(Investigation.owner_id == user.id)
                ).all()
                for investigation in investigations:
                    storage_paths.extend(item.storage_path for item in investigation.attachments)
                    db.delete(investigation)
                db.delete(user)
                db.commit()
        for path in set(storage_paths):
            try:
                storage.delete(path)
            except Exception:
                pass
