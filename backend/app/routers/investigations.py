import hashlib
import tempfile
from pathlib import Path
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import get_current_user
from ..models import Attachment, Investigation, InvestigationNote, Submission, User, utcnow
from ..storage_service import (
    StorageConfigurationError,
    StorageServiceError,
    get_storage_service,
)
from ..schemas import (
    InvestigationCreate,
    InvestigationOut,
    InvestigationStatus,
    InvestigationStatusUpdate,
    InvestigationUpdate,
    NoteCreate,
    NoteOut,
    SubmissionOut,
)


router = APIRouter(prefix="/investigations", tags=["investigations"])


def get_owned_investigation(
    investigation_id: str, db: Session, user: User
) -> Investigation:
    investigation = db.get(Investigation, investigation_id)
    if investigation is None or investigation.owner_id != user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Investigation not found")
    return investigation


def investigation_out(investigation: Investigation) -> InvestigationOut:
    submission = investigation.submission
    return InvestigationOut(
        id=investigation.id,
        title=investigation.title,
        status=investigation.status,
        visibility=investigation.visibility,
        created_at=investigation.created_at,
        updated_at=investigation.updated_at,
        submission=SubmissionOut(
            original_text=submission.original_text,
            context=submission.context,
            content_hash=submission.content_hash,
            created_at=submission.created_at,
        ),
    )


def claim_hash(claim_text: str) -> str:
    return hashlib.sha256(claim_text.encode("utf-8")).hexdigest()


def search_pattern(value: str) -> str:
    escaped = value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return f"%{escaped}%"


@router.post("", response_model=InvestigationOut, status_code=status.HTTP_201_CREATED)
def create_investigation(
    payload: InvestigationCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> InvestigationOut:
    investigation = Investigation(
        owner_id=user.id,
        title=payload.title,
        status="received",
        visibility="private",
    )
    investigation.submission = Submission(
        original_text=payload.claim_text,
        context=payload.context,
        content_hash=claim_hash(payload.claim_text),
    )
    db.add(investigation)
    db.commit()
    db.refresh(investigation)
    return investigation_out(investigation)


@router.get("", response_model=list[InvestigationOut])
def list_investigations(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
    search: str | None = Query(default=None, max_length=200),
    status_filter: InvestigationStatus | None = Query(default=None, alias="status"),
    sort: Literal["newest", "oldest"] = Query(default="newest"),
) -> list[InvestigationOut]:
    query = select(Investigation).join(Submission).where(Investigation.owner_id == user.id)
    if search and search.strip():
        pattern = search_pattern(search.strip())
        query = query.where(
            or_(
                Investigation.title.ilike(pattern, escape="\\"),
                Submission.original_text.ilike(pattern, escape="\\"),
            )
        )
    if status_filter is not None:
        query = query.where(Investigation.status == status_filter)

    if sort == "oldest":
        query = query.order_by(Investigation.created_at.asc(), Investigation.id.asc())
    else:
        query = query.order_by(Investigation.created_at.desc(), Investigation.id.desc())

    investigations = db.scalars(query).all()
    return [investigation_out(investigation) for investigation in investigations]


@router.get("/{investigation_id}", response_model=InvestigationOut)
def get_investigation(
    investigation_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> InvestigationOut:
    investigation = get_owned_investigation(investigation_id, db, user)
    return investigation_out(investigation)


@router.patch("/{investigation_id}", response_model=InvestigationOut)
def update_investigation(
    investigation_id: str,
    payload: InvestigationUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> InvestigationOut:
    investigation = get_owned_investigation(investigation_id, db, user)
    supplied = payload.model_fields_set
    if "title" in supplied:
        investigation.title = payload.title
    if "claim_text" in supplied:
        investigation.submission.original_text = payload.claim_text
        investigation.submission.content_hash = claim_hash(payload.claim_text)
    if "context" in supplied:
        investigation.submission.context = payload.context
    investigation.updated_at = utcnow()
    db.commit()
    db.refresh(investigation)
    return investigation_out(investigation)


@router.patch("/{investigation_id}/status", response_model=InvestigationOut)
def update_investigation_status(
    investigation_id: str,
    payload: InvestigationStatusUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> InvestigationOut:
    investigation = get_owned_investigation(investigation_id, db, user)
    investigation.status = payload.status
    investigation.updated_at = utcnow()
    db.commit()
    db.refresh(investigation)
    return investigation_out(investigation)


def _restore_attachment_backups(storage, backups: list[tuple[str, Path, str]]) -> bool:
    failed = False
    for storage_path, backup_path, mime_type in backups:
        try:
            storage.upload(
                storage_path, backup_path.read_bytes(), mime_type, upsert=True
            )
        except (OSError, StorageServiceError):
            failed = True
    return failed


@router.delete("/{investigation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_investigation(
    investigation_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
    storage=Depends(get_storage_service),
) -> Response:
    investigation = get_owned_investigation(investigation_id, db, user)
    attachments = db.scalars(
        select(Attachment).where(Attachment.investigation_id == investigation.id)
    ).all()
    if not attachments:
        db.delete(investigation)
        db.commit()
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    with tempfile.TemporaryDirectory() as directory:
        backups: list[tuple[str, Path, str]] = []
        delete_attempted = False
        try:
            for attachment in attachments:
                content = storage.download(attachment.storage_path)
                backup_path = Path(directory) / attachment.id
                backup_path.write_bytes(content)
                backups.append(
                    (attachment.storage_path, backup_path, attachment.mime_type)
                )
            delete_attempted = True
            storage.delete_many([attachment.storage_path for attachment in attachments])
            db.delete(investigation)
            db.commit()
        except StorageServiceError as error:
            db.rollback()
            restore_failed = delete_attempted and _restore_attachment_backups(
                storage, backups
            )
            if isinstance(error, StorageConfigurationError):
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail="Attachment storage is not configured",
                ) from error
            detail = "Attachment storage could not complete the investigation deletion"
            if restore_failed:
                detail += "; storage consistency may need review"
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY, detail=detail
            ) from error
        except Exception as error:
            db.rollback()
            restore_failed = delete_attempted and _restore_attachment_backups(
                storage, backups
            )
            detail = "Investigation could not be deleted"
            if restore_failed:
                detail += "; storage consistency may need review"
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=detail
            ) from error
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{investigation_id}/notes", response_model=list[NoteOut])
def list_investigation_notes(
    investigation_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[NoteOut]:
    investigation = get_owned_investigation(investigation_id, db, user)
    notes = db.scalars(
        select(InvestigationNote)
        .where(InvestigationNote.investigation_id == investigation.id)
        .order_by(InvestigationNote.created_at.asc(), InvestigationNote.id.asc())
    ).all()
    return notes


@router.post(
    "/{investigation_id}/notes",
    response_model=NoteOut,
    status_code=status.HTTP_201_CREATED,
)
def create_investigation_note(
    investigation_id: str,
    payload: NoteCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> NoteOut:
    investigation = get_owned_investigation(investigation_id, db, user)
    note = InvestigationNote(investigation_id=investigation.id, body=payload.body)
    db.add(note)
    db.commit()
    db.refresh(note)
    return note
