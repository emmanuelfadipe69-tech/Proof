import base64
import io
import zipfile

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.models import Attachment
from app.db import SessionLocal
from app.storage_service import (
    MAX_ATTACHMENT_BYTES,
    StorageObjectNotFound,
    StorageServiceError,
    get_storage_service,
)


PASSWORD = "correct-horse-battery"


class FakeStorage:
    def __init__(self):
        self.files = {}
        self.fail_upload = False
        self.fail_delete = False

    def upload(self, path, content, content_type, *, upsert=False):
        if self.fail_upload:
            raise StorageServiceError("upload failed")
        if not upsert and path in self.files:
            raise StorageServiceError("already exists")
        self.files[path] = bytes(content)

    def download(self, path):
        if path not in self.files:
            raise StorageObjectNotFound("not found")
        return self.files[path]

    def delete(self, path):
        if self.fail_delete:
            raise StorageServiceError("delete failed")
        self.files.pop(path, None)

    def delete_many(self, paths):
        for path in paths:
            self.delete(path)


@pytest.fixture(autouse=True)
def fake_storage():
    storage = FakeStorage()
    app.dependency_overrides[get_storage_service] = lambda: storage
    yield storage
    app.dependency_overrides.pop(get_storage_service, None)


def register(client, email):
    response = client.post(
        "/api/auth/register", json={"email": email, "password": PASSWORD}
    )
    assert response.status_code == 201


def create_investigation(client, title="Attachment test investigation"):
    response = client.post(
        "/api/investigations",
        json={
            "title": title,
            "claim_text": "A claim used to test private attachment management.",
        },
    )
    assert response.status_code == 201
    return response.json()


def upload(client, investigation_id, filename, content, content_type="application/octet-stream", **data):
    return client.post(
        f"/api/investigations/{investigation_id}/attachments",
        files={"file": (filename, content, content_type)},
        data=data,
    )


def make_docx():
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as archive:
        archive.writestr("[Content_Types].xml", "<Types/>")
        archive.writestr("word/document.xml", "<document/>")
    return buffer.getvalue()


def test_attachment_crud_persistence_and_secure_download(client, fake_storage):
    register(client, "owner@example.com")
    investigation = create_investigation(client)
    content = b"%PDF-1.4\nprivate test document\n"
    response = upload(
        client,
        investigation["id"],
        "private report.pdf",
        content,
        "application/pdf",
        description="Owner-only source material",
    )
    assert response.status_code == 201, response.text
    created = response.json()
    assert created["original_filename"] == "private report.pdf"
    assert created["mime_type"] == "application/pdf"
    assert created["size_bytes"] == len(content)
    assert created["upload_status"] == "uploaded"
    assert created["description"] == "Owner-only source material"
    assert "storage_path" not in created
    assert len(fake_storage.files) == 1

    base = f"/api/investigations/{investigation['id']}/attachments"
    assert [item["id"] for item in client.get(base).json()] == [created["id"]]
    assert client.get(f"{base}/{created['id']}").status_code == 200
    downloaded = client.get(f"{base}/{created['id']}/download")
    assert downloaded.status_code == 200
    assert downloaded.content == content
    assert downloaded.headers["content-type"].startswith("application/pdf")
    assert "attachment" in downloaded.headers["content-disposition"]
    assert downloaded.headers["cache-control"] == "private, no-store"

    assert client.post("/api/auth/logout").status_code == 204
    assert client.post(
        "/api/auth/login", json={"email": "owner@example.com", "password": PASSWORD}
    ).status_code == 200
    assert len(client.get(base).json()) == 1
    assert client.delete(f"{base}/{created['id']}").status_code == 204
    assert fake_storage.files == {}
    assert client.get(f"{base}/{created['id']}").status_code == 404
    assert client.get(f"{base}/{created['id']}/download").status_code == 404


def test_supported_file_types_are_validated_by_content(client):
    register(client, "owner@example.com")
    investigation = create_investigation(client)
    png = base64.b64decode(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="
    )
    files = [
        ("report.pdf", b"%PDF-1.4\ntest"),
        ("notes.txt", b"Private text notes"),
        ("document.docx", make_docx()),
        ("pixel.png", png),
        ("photo.jpg", b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01"),
        ("photo.jpeg", b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01"),
        ("image.webp", b"RIFF\x04\x00\x00\x00WEBP"),
    ]
    for filename, content in files:
        response = upload(client, investigation["id"], filename, content)
        assert response.status_code == 201, (filename, response.text)
    assert len(client.get(f"/api/investigations/{investigation['id']}/attachments").json()) == len(files)


def test_invalid_files_and_size_limit_are_rejected(client, fake_storage):
    register(client, "owner@example.com")
    investigation = create_investigation(client)
    base = f"/api/investigations/{investigation['id']}/attachments"
    invalid_files = [
        ("program.exe", b"not supported"),
        ("report.txt", b"%PDF-1.4\nnot text"),
        ("fake.pdf", b"not a pdf"),
        ("empty.txt", b""),
        ("broken.docx", b"PK\x03\x04not a docx"),
    ]
    for filename, content in invalid_files:
        response = upload(client, investigation["id"], filename, content)
        assert response.status_code == 422, (filename, response.status_code)
    oversized = upload(
        client, investigation["id"], "large.pdf", b"%PDF-" + b"x" * MAX_ATTACHMENT_BYTES
    )
    assert oversized.status_code == 413
    assert client.get(base).json() == []
    assert fake_storage.files == {}


def test_attachment_ownership_is_enforced_for_every_operation(client, fake_storage):
    register(client, "owner@example.com")
    investigation = create_investigation(client)
    created = upload(client, investigation["id"], "private.pdf", b"%PDF-1.4\nprivate").json()
    base = f"/api/investigations/{investigation['id']}/attachments"

    with TestClient(app) as other_client:
        register(other_client, "other@example.com")
        assert other_client.get(base).status_code == 404
        assert other_client.get(f"{base}/{created['id']}").status_code == 404
        assert other_client.get(f"{base}/{created['id']}/download").status_code == 404
        assert other_client.delete(f"{base}/{created['id']}").status_code == 404
        assert upload(other_client, investigation["id"], "stolen.pdf", b"%PDF-1.4\nstolen").status_code == 404

    assert len(client.get(base).json()) == 1
    assert len(fake_storage.files) == 1
    assert client.get(f"{base}/{created['id']}/download").content == b"%PDF-1.4\nprivate"


def test_attachment_endpoints_require_authentication(client):
    register(client, "owner@example.com")
    investigation = create_investigation(client)
    created = upload(client, investigation["id"], "private.pdf", b"%PDF-1.4\nprivate").json()
    base = f"/api/investigations/{investigation['id']}/attachments"
    client.post("/api/auth/logout")

    assert client.get(base).status_code == 401
    assert client.get(f"{base}/{created['id']}").status_code == 401
    assert client.get(f"{base}/{created['id']}/download").status_code == 401
    assert client.delete(f"{base}/{created['id']}").status_code == 401
    assert upload(client, investigation["id"], "private.pdf", b"%PDF-1.4\nprivate").status_code == 401


def test_storage_failures_do_not_confirm_success(client, fake_storage):
    register(client, "owner@example.com")
    investigation = create_investigation(client)
    base = f"/api/investigations/{investigation['id']}/attachments"
    fake_storage.fail_upload = True
    assert upload(client, investigation["id"], "private.pdf", b"%PDF-1.4\nprivate").status_code == 502
    assert client.get(base).json() == []

    fake_storage.fail_upload = False
    created = upload(client, investigation["id"], "private.pdf", b"%PDF-1.4\nprivate").json()
    fake_storage.fail_delete = True
    assert client.delete(f"{base}/{created['id']}").status_code == 502
    assert len(client.get(base).json()) == 1
    assert len(fake_storage.files) == 1


def test_deleting_investigation_removes_attachment_records_and_files(client, fake_storage):
    register(client, "owner@example.com")
    investigation = create_investigation(client)
    created = upload(client, investigation["id"], "private.pdf", b"%PDF-1.4\nprivate").json()

    assert client.delete(f"/api/investigations/{investigation['id']}").status_code == 204
    assert fake_storage.files == {}
    with SessionLocal() as db:
        assert db.get(Attachment, created["id"]) is None


def test_failed_investigation_storage_deletion_preserves_records_and_files(client, fake_storage):
    register(client, "owner@example.com")
    investigation = create_investigation(client)
    content = b"%PDF-1.4\nprivate"
    created = upload(client, investigation["id"], "private.pdf", content).json()
    fake_storage.fail_delete = True

    response = client.delete(f"/api/investigations/{investigation['id']}")
    assert response.status_code == 502
    assert client.get(f"/api/investigations/{investigation['id']}").status_code == 200
    assert len(client.get(f"/api/investigations/{investigation['id']}/attachments").json()) == 1
    assert list(fake_storage.files.values()) == [content]
    with SessionLocal() as db:
        assert db.get(Attachment, created["id"]) is not None
