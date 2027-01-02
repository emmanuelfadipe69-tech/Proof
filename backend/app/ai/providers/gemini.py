import json
from typing import TypeVar

from pydantic import BaseModel, ValidationError

from ..exceptions import ProviderResponseError, ProviderUnavailableError
from ..provider_config import ProviderConfig, ensure_provider_ready
from ..schemas import ClaimInterpretation, EvidenceAnalysis, ReportDraft
from .base import map_provider_exception, run_with_retries, utc_now


ResponseT = TypeVar("ResponseT", bound=BaseModel)


class GeminiProvider:
    def __init__(self, config: ProviderConfig) -> None:
        self.config = config
        self._client = None
        self._types = None
        self.last_metadata: dict[str, object] = {}

    def _get_client(self):
        ensure_provider_ready(self.config)
        if self._client is not None:
            return self._client
        try:
            from google import genai
            from google.genai import types
        except ImportError as error:
            unavailable = ProviderUnavailableError(provider=self.config.name)
            unavailable.retryable = False
            raise unavailable from error
        self._types = types
        try:
            self._client = genai.Client(
                api_key=self.config.api_key,
                http_options=types.HttpOptions(timeout=self.config.timeout_seconds),
            )
        except Exception as error:
            raise map_provider_exception(self.config.name, error) from error
        return self._client

    @staticmethod
    def _response_text(response) -> str:
        try:
            text = getattr(response, "text", None)
            if text:
                return text
        except (AttributeError, ValueError):
            pass
        parts: list[str] = []
        for candidate in getattr(response, "candidates", []) or []:
            content = getattr(candidate, "content", None)
            for part in getattr(content, "parts", []) or []:
                text = getattr(part, "text", None)
                if text:
                    parts.append(text)
        return "".join(parts)

    @staticmethod
    def _usage(response) -> dict[str, int | float]:
        usage = getattr(response, "usage_metadata", None)
        result: dict[str, int | float] = {}
        for key in ("prompt_token_count", "candidates_token_count", "total_token_count"):
            value = getattr(usage, key, None)
            if isinstance(value, (int, float)):
                result[key] = value
        return result

    def _metadata(self, response, operation: str) -> dict[str, object]:
        metadata = {
            "model": getattr(response, "model_version", None) or self.config.model,
            "usage": self._usage(response),
            "execution": {"provider": self.config.name, "operation": operation},
            "retrieved_at": utc_now().isoformat(),
        }
        self.last_metadata = metadata
        return metadata

    def _validate_structured(self, response, response_model: type[ResponseT]) -> ResponseT:
        parsed = getattr(response, "parsed", None)
        if parsed is None:
            text = self._response_text(response)
            if text.strip():
                try:
                    parsed = json.loads(text)
                except json.JSONDecodeError as error:
                    raise ProviderResponseError(provider=self.config.name) from error
        if parsed is None:
            raise ProviderResponseError(provider=self.config.name)
        try:
            if isinstance(parsed, response_model):
                return parsed
            if isinstance(parsed, BaseModel):
                parsed = parsed.model_dump()
            return response_model.model_validate(parsed)
        except (ValidationError, TypeError, ValueError) as error:
            raise ProviderResponseError(provider=self.config.name) from error

    def _structured_request(
        self,
        response_model: type[ResponseT],
        *,
        system: str,
        user: str,
        operation: str,
    ) -> ResponseT:
        ensure_provider_ready(self.config)

        def operation_request():
            client = self._get_client()
            config = self._types.GenerateContentConfig(
                system_instruction=system,
                max_output_tokens=1600,
                response_mime_type="application/json",
                response_schema=response_model.model_json_schema(),
            )
            response = client.models.generate_content(
                model=self.config.model,
                contents=user,
                config=config,
            )
            parsed = self._validate_structured(response, response_model)
            self._metadata(response, operation)
            return parsed

        return run_with_retries(
            operation_request,
            provider=self.config.name,
            max_retries=self.config.max_retries,
        )

    def check_connection(self) -> dict[str, object]:
        ensure_provider_ready(self.config)

        def operation_request():
            client = self._get_client()
            response = client.models.generate_content(
                model=self.config.model,
                contents="Reply with OK",
                config=self._types.GenerateContentConfig(
                    system_instruction="Reply with OK",
                    max_output_tokens=8,
                    response_mime_type="text/plain",
                ),
            )
            if not self._response_text(response).strip():
                raise ProviderResponseError(provider=self.config.name)
            return self._metadata(response, "connectivity")

        return run_with_retries(
            operation_request,
            provider=self.config.name,
            max_retries=self.config.max_retries,
        )

    def interpret_claim(self, claim_text: str, context: str | None = None) -> ClaimInterpretation:
        if not claim_text.strip():
            raise ValueError("Claim text is required")
        prompt = (
            "Interpret the following claim for independent investigation. Identify the exact assertion, "
            "entities, dates, and targeted research questions. Separate retrieved facts from interpretation. "
            "Do not invent sources, quotations, dates, or citations. Return only the requested JSON schema.\n\n"
            f"Claim: {claim_text}\nContext: {context or 'Not supplied'}"
        )
        return self._structured_request(
            ClaimInterpretation,
            system="You are a careful claim analyst. Never fabricate evidence or citations.",
            user=prompt,
            operation="claim_interpretation",
        )

    def generate_research_questions(self, claim_text: str, context: str | None = None) -> list[str]:
        return self.interpret_claim(claim_text, context).research_questions

    def analyze_evidence(
        self, claim_text: str, evidence: list[dict[str, object]]
    ) -> EvidenceAnalysis:
        if not claim_text.strip():
            raise ValueError("Claim text is required")
        prompt = (
            "Analyze only the supplied claim and retrieved evidence. Identify supporting and contradicting "
            "information, information gaps, and your interpretation. Do not invent sources or quotations. "
            "Return only the requested JSON schema.\n\n"
            f"Claim: {claim_text}\nEvidence: {json.dumps(evidence, default=str)}"
        )
        return self._structured_request(
            EvidenceAnalysis,
            system="You are an evidence analyst. Distinguish retrieved facts from inference and uncertainty.",
            user=prompt,
            operation="evidence_analysis",
        )

    def compare_evidence(
        self, claim_text: str, evidence: list[dict[str, object]]
    ) -> EvidenceAnalysis:
        return self.analyze_evidence(claim_text, evidence)

    def analyze_retrieved_content(
        self, claim_text: str, evidence: list[dict[str, object]]
    ) -> EvidenceAnalysis:
        return self.analyze_evidence(claim_text, evidence)

    def draft_report(
        self, claim_text: str, analysis: dict[str, object]
    ) -> ReportDraft:
        prompt = (
            "Draft an investigation report using only the supplied claim and analysis. Ground every finding "
            "in supplied evidence, preserve uncertainty, and list limitations and sources. Do not add new facts, "
            "sources, quotations, dates, or citations. Return only the requested JSON schema.\n\n"
            f"Claim: {claim_text}\nAnalysis: {json.dumps(analysis, default=str)}"
        )
        return self._structured_request(
            ReportDraft,
            system="You are a research report writer. Do not fabricate evidence or citations.",
            user=prompt,
            operation="report_draft",
        )
