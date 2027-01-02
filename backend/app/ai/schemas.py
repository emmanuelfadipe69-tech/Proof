from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


ProviderName = Literal["claude", "firecrawl", "gemini"]


class ProviderErrorOut(BaseModel):
    code: str
    message: str
    retryable: bool
    provider: str | None = None
    retry_after: float | None = None


class ProviderStatusOut(BaseModel):
    provider: ProviderName
    status: str
    configured: bool
    enabled: bool
    eligible: bool
    can_test: bool
    model: str | None = None
    message: str
    last_checked_at: datetime | None = None
    last_error: ProviderErrorOut | None = None


class ProviderTestOut(BaseModel):
    provider: ProviderName
    status: str
    connected: bool
    message: str
    model: str | None = None
    usage: dict[str, str | int | float | bool] = Field(default_factory=dict)
    execution: dict[str, str | int | float | bool] = Field(default_factory=dict)
    checked_at: datetime


class ClaimInterpretation(BaseModel):
    model_config = ConfigDict(extra="ignore")

    assertion: str
    entities: list[str] = Field(default_factory=list)
    dates: list[str] = Field(default_factory=list)
    research_questions: list[str] = Field(default_factory=list)
    retrieved_facts: list[str] = Field(default_factory=list)
    interpretation: str
    sources: list[str] = Field(default_factory=list)


class EvidenceAnalysis(BaseModel):
    model_config = ConfigDict(extra="ignore")

    retrieved_facts: list[str] = Field(default_factory=list)
    interpretation: str
    findings: list[str] = Field(default_factory=list)
    contradictions: list[str] = Field(default_factory=list)
    gaps: list[str] = Field(default_factory=list)
    sources: list[str] = Field(default_factory=list)


class ReportDraft(BaseModel):
    model_config = ConfigDict(extra="ignore")

    summary: str
    findings: list[str] = Field(default_factory=list)
    limitations: list[str] = Field(default_factory=list)
    sources: list[str] = Field(default_factory=list)


class SourceResult(BaseModel):
    url: str
    title: str | None = None
    description: str | None = None
    publication_date: str | None = None
    retrieved_at: datetime
    metadata: dict[str, str] = Field(default_factory=dict)


class ScrapedPage(BaseModel):
    url: str
    title: str | None = None
    content: str
    publication_date: str | None = None
    retrieved_at: datetime
    metadata: dict[str, str] = Field(default_factory=dict)
