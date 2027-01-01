from urllib.parse import quote

from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..attachment_validation import safe_original_filename, validate_attachment
from ..db import get_db
from ..deps import get_current_user
from ..models import Attachment, Evidence, User, new_id
from ..schemas import AttachmentOut
from ..storage_service import (
    ATTACHMENT_BUCKET,
    MAX_ATTACHMENT_BYTES,
    StorageConfigurationError,
    StorageObjectNotFound,
    StorageServiceError,
    get_storage_service,
)
from .investigations import get_owned_investigation


router = APIRouter(
    prefix="/investigations/{investigation_id}/attachments", tags=["attachments"]
)


def get_owned_attachment(
    investigation_id: str, attachment_id: str, db: Session, user: User
) -> Attachment:
    investigation = get_owned_investigation(investigation_id, db, user)
    attachment = db.get(Attachment, attachment_id)
    if (
        attachment is None
        or attachment.investigation_id != investigation.id
        or attachment.owner_id != user.id
    ):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Attachment not found")
    return attachment


def storage_http_error(error: StorageServiceError) -> HTTPException:
    if isinstance(error, StorageConfigurationError):
        return HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Attachment storage is not configured",
        )
    if isinstance(error, StorageObjectNotFound):
        return HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Stored file not found"
        )
    return HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail="Attachment storage could not complete the request",
    )


def clean_description(value: str | None) -> str | None:
    if value is None:
        return None
    value = value.strip()
    if len(value) > 5000:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Description cannot exceed 5000 characters",
        )
    return value or None


def validate_evidence(
    db: Session, investigation_id: str, evidence_id: str | None
) -> str | None:
    if not evidence_id:
        return None
    evidence = db.get(Evidence, evidence_id)
    if evidence is None or evidence.investigation_id != investigation_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evidence not found")
    return evidence.id


async def read_validated_upload(file: UploadFile):
    try:
        if file.size is not None and file.size > MAX_ATTACHMENT_BYTES:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="File exceeds the 10 MB attachment limit",
            )
        content = await file.read(MAX_ATTACHMENT_BYTES + 1)
        if len(content) > MAX_ATTACHMENT_BYTES:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="File exceeds the 10 MB attachment limit",
            )
        filename = safe_original_filename(file.filename or "")
        try:
            validated = validate_attachment(filename, content)
        except ValueError as error:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(error)
            ) from error
        return filename, content, validated
    finally:
        await file.close()


def content_disposition(filename: str) -> str:
    fallback = filename.encode("ascii", "ignore").decode("ascii")
    fallback = fallback.replace("\\", "_").replace('"', "_").replace("\r", "_").replace("\n", "_")
    fallback = fallback or "attachment"
    return f"attachment; filename=\"{fallback}\"; filename*=UTF-8''{quote(filename, safe='')}"


@router.post("", response_model=AttachmentOut, status_code=status.HTTP_201_CREATED)
async def upload_attachment(
    investigation_id: str,
    file: UploadFile = File(...),
    description: str | None = Form(default=None),
    evidence_id: str | None = Form(default=None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
    storage=Depends(get_storage_service),
) -> AttachmentOut:
    investigation = get_owned_investigation(investigation_id, db, user)
    description = clean_description(description)
    evidence_id = validate_evidence(db, investigation.id, evidence_id)
    filename, content, validated = await read_validated_upload(file)
    attachment_id = new_id()
    storage_path = f"{investigation.id}/{attachment_id}/{attachment_id}{validated.extension}"

    try:
        storage.upload(storage_path, content, validated.mime_type)
    except StorageServiceError as error:
        raise storage_http_error(error) from error

    attachment = Attachment(
        id=attachment_id,
        investigation_id=investigation.id,
        owner_id=user.id,
        original_filename=filename,
        storage_path=storage_path,
        extension=validated.extension,
        mime_type=validated.mime_type,
        size_bytes=len(content),
        bucket=ATTACHMENT_BUCKET,
        description=description,
        evidence_id=evidence_id,
        upload_status="uploaded",
    )
    db.add(attachment)
    try:
        db.commit()
    except Exception as error:
        db.rollback()
        try:
            storage.delete(storage_path)
        except StorageServiceError:
            pass
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Attachment metadata could not be saved; upload was not confirmed",
        ) from error
    db.refresh(attachment)
    return attachment


@router.get("", response_model=list[AttachmentOut])
def list_attachments(
    investigation_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[AttachmentOut]:
    investigation = get_owned_investigation(investigation_id, db, user)
    return db.scalars(
        select(Attachment)
        .where(
            Attachment.investigation_id == investigation.id,
            Attachment.owner_id == user.id,
        )
        .order_by(Attachment.created_at.desc(), Attachment.id.desc())
    ).all()


@router.get("/{attachment_id}", response_model=AttachmentOut)
def get_attachment(
    investigation_id: str,
    attachment_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> AttachmentOut:
    return get_owned_attachment(investigation_id, attachment_id, db, user)


@router.get("/{attachment_id}/download")
def download_attachment(
    investigation_id: str,
    attachment_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
    storage=Depends(get_storage_service),
) -> Response:
    attachment = get_owned_attachment(investigation_id, attachment_id, db, user)
    try:
        content = storage.download(attachment.storage_path)
    except StorageServiceError as error:
        raise storage_http_error(error) from error
    return Response(
        content=content,
        media_type=attachment.mime_type,
        headers={
            "Content-Disposition": content_disposition(attachment.original_filename),
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.delete("/{attachment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_attachment(
    investigation_id: str,
    attachment_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
    storage=Depends(get_storage_service),
) -> Response:
    attachment = get_owned_attachment(investigation_id, attachment_id, db, user)
    try:
        content = storage.download(attachment.storage_path)
        storage.delete(attachment.storage_path)
    except StorageServiceError as error:
        raise storage_http_error(error) from error

    try:
        db.delete(attachment)
        db.commit()
    except Exception as error:
        db.rollback()
        try:
            storage.upload(
                attachment.storage_path, content, attachment.mime_type, upsert=True
            )
        except StorageServiceError:
            pass
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Attachment metadata could not be deleted; storage consistency may need review",
        ) from error
    return Response(status_code=status.HTTP_204_NO_CONTENT)
