from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator


InvestigationStatus = Literal[
    "received", "clarifying", "researching", "under_review", "completed"
]


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.lower()


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.lower()


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: EmailStr


class InvestigationCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    claim_text: str = Field(min_length=10, max_length=20000)
    context: str | None = Field(default=None, max_length=5000)

    @field_validator("title", "claim_text")
    @classmethod
    def clean_required_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Text fields cannot be blank")
        return value

    @field_validator("context")
    @classmethod
    def clean_optional_context(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return value.strip() or None


class InvestigationUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=200)
    claim_text: str | None = Field(default=None, min_length=10, max_length=20000)
    context: str | None = Field(default=None, max_length=5000)

    @field_validator("title", "claim_text", mode="before")
    @classmethod
    def clean_required_text(cls, value: str | None) -> str | None:
        if value is None or not isinstance(value, str):
            return value
        value = value.strip()
        if not value:
            raise ValueError("Text fields cannot be blank")
        return value

    @field_validator("context", mode="before")
    @classmethod
    def clean_optional_context(cls, value: str | None) -> str | None:
        if value is None or not isinstance(value, str):
            return value
        return value.strip() or None

    @model_validator(mode="after")
    def validate_supplied_fields(self):
        supplied = self.model_fields_set
        if not supplied:
            raise ValueError("Provide at least one field to update")
        if "title" in supplied and self.title is None:
            raise ValueError("Title cannot be null")
        if "claim_text" in supplied and self.claim_text is None:
            raise ValueError("Claim text cannot be null")
        return self


class InvestigationStatusUpdate(BaseModel):
    status: InvestigationStatus


class NoteCreate(BaseModel):
    body: str = Field(min_length=1, max_length=10000)

    @field_validator("body", mode="before")
    @classmethod
    def clean_body(cls, value: str) -> str:
        if not isinstance(value, str):
            return value
        value = value.strip()
        if not value:
            raise ValueError("Note cannot be blank")
        return value


class NoteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    investigation_id: str
    body: str
    created_at: datetime


class SubmissionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    original_text: str
    context: str | None
    content_hash: str
    created_at: datetime


class InvestigationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    status: str
    visibility: str
    created_at: datetime
    updated_at: datetime
    submission: SubmissionOut
