import hashlib

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import get_current_user
from ..models import Investigation, Submission, User
from ..schemas import InvestigationCreate, InvestigationOut, SubmissionOut


router = APIRouter(prefix="/investigations", tags=["investigations"])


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
        content_hash=hashlib.sha256(payload.claim_text.encode("utf-8")).hexdigest(),
    )
    db.add(investigation)
    db.commit()
    db.refresh(investigation)
    return investigation_out(investigation)


@router.get("", response_model=list[InvestigationOut])
def list_investigations(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> list[InvestigationOut]:
    investigations = db.scalars(
        select(Investigation)
        .where(Investigation.owner_id == user.id)
        .order_by(Investigation.created_at.desc())
    ).all()
    return [investigation_out(investigation) for investigation in investigations]


@router.get("/{investigation_id}", response_model=InvestigationOut)
def get_investigation(
    investigation_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> InvestigationOut:
    investigation = db.get(Investigation, investigation_id)
    if investigation is None or investigation.owner_id != user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Investigation not found")
    return investigation_out(investigation)
