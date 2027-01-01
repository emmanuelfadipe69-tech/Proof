from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import get_current_user
from ..models import Evidence, User, utcnow
from ..schemas import (
    EvidenceClassification,
    EvidenceCreate,
    EvidenceOut,
    EvidenceUpdate,
    EvidenceVerificationStatus,
)
from .investigations import get_owned_investigation, search_pattern


router = APIRouter(
    prefix="/investigations/{investigation_id}/evidence", tags=["evidence"]
)


def get_owned_evidence(
    investigation_id: str, evidence_id: str, db: Session, user: User
) -> Evidence:
    investigation = get_owned_investigation(investigation_id, db, user)
    evidence = db.get(Evidence, evidence_id)
    if evidence is None or evidence.investigation_id != investigation.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evidence not found")
    return evidence


def ensure_unique_source(
    db: Session, investigation_id: str, source_url: str, exclude_id: str | None = None
) -> None:
    query = select(Evidence.id).where(
        Evidence.investigation_id == investigation_id,
        Evidence.source_url == source_url,
    )
    if exclude_id is not None:
        query = query.where(Evidence.id != exclude_id)
    if db.scalar(query) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A source with this URL already exists for this investigation",
        )


def commit_evidence(db: Session) -> None:
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A source with this URL already exists for this investigation",
        )


@router.post("", response_model=EvidenceOut, status_code=status.HTTP_201_CREATED)
def create_evidence(
    investigation_id: str,
    payload: EvidenceCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> EvidenceOut:
    investigation = get_owned_investigation(investigation_id, db, user)
    source_url = str(payload.source_url)
    ensure_unique_source(db, investigation.id, source_url)
    evidence = Evidence(
        investigation_id=investigation.id,
        title=payload.title,
        publisher=payload.publisher,
        source_url=source_url,
        publication_date=payload.publication_date,
        excerpt=payload.excerpt,
        summary=payload.summary,
        classification=payload.classification,
        reliability_assessment=payload.reliability_assessment,
        verification_status=payload.verification_status,
        private_notes=payload.private_notes,
        origin=payload.origin,
    )
    db.add(evidence)
    commit_evidence(db)
    db.refresh(evidence)
    return evidence


@router.get("", response_model=list[EvidenceOut])
def list_evidence(
    investigation_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
    search: str | None = Query(default=None, max_length=200),
    classification: EvidenceClassification | None = Query(default=None),
    verification_status: EvidenceVerificationStatus | None = Query(default=None),
    sort: Literal["newest", "oldest"] = Query(default="newest"),
) -> list[EvidenceOut]:
    investigation = get_owned_investigation(investigation_id, db, user)
    query = select(Evidence).where(Evidence.investigation_id == investigation.id)
    if search and search.strip():
        pattern = search_pattern(search.strip())
        query = query.where(
            or_(
                Evidence.title.ilike(pattern, escape="\\"),
                Evidence.publisher.ilike(pattern, escape="\\"),
            )
        )
    if classification is not None:
        query = query.where(Evidence.classification == classification)
    if verification_status is not None:
        query = query.where(Evidence.verification_status == verification_status)
    if sort == "oldest":
        query = query.order_by(Evidence.created_at.asc(), Evidence.id.asc())
    else:
        query = query.order_by(Evidence.created_at.desc(), Evidence.id.desc())
    return db.scalars(query).all()


@router.get("/{evidence_id}", response_model=EvidenceOut)
def get_evidence(
    investigation_id: str,
    evidence_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> EvidenceOut:
    return get_owned_evidence(investigation_id, evidence_id, db, user)


@router.patch("/{evidence_id}", response_model=EvidenceOut)
def update_evidence(
    investigation_id: str,
    evidence_id: str,
    payload: EvidenceUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> EvidenceOut:
    evidence = get_owned_evidence(investigation_id, evidence_id, db, user)
    supplied = payload.model_fields_set
    if "source_url" in supplied:
        source_url = str(payload.source_url)
        ensure_unique_source(db, evidence.investigation_id, source_url, evidence.id)
        evidence.source_url = source_url
    for field in (
        "title",
        "publisher",
        "publication_date",
        "excerpt",
        "summary",
        "classification",
        "reliability_assessment",
        "verification_status",
        "private_notes",
        "origin",
    ):
        if field in supplied:
            setattr(evidence, field, getattr(payload, field))
    evidence.updated_at = utcnow()
    commit_evidence(db)
    db.refresh(evidence)
    return evidence


@router.delete("/{evidence_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_evidence(
    investigation_id: str,
    evidence_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Response:
    evidence = get_owned_evidence(investigation_id, evidence_id, db, user)
    db.delete(evidence)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
