from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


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
