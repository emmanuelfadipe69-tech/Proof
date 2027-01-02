class ProviderError(Exception):
    code = "provider_error"
    http_status = 502
    retryable = False
    default_message = "The provider request could not be completed."

    def __init__(
        self,
        message: str | None = None,
        *,
        provider: str | None = None,
        retry_after: float | None = None,
    ) -> None:
        self.message = message or self.default_message
        self.provider = provider
        self.retry_after = retry_after
        super().__init__(self.message)

    def as_dict(self) -> dict[str, object]:
        result: dict[str, object] = {
            "code": self.code,
            "message": self.message,
            "retryable": self.retryable,
        }
        if self.provider:
            result["provider"] = self.provider
        if self.retry_after is not None:
            result["retry_after"] = self.retry_after
        return result


class ProviderNotConfigured(ProviderError):
    code = "not_configured"
    http_status = 503
    default_message = "This provider is not configured."


class ProviderMissingCredentials(ProviderError):
    code = "missing_credentials"
    http_status = 503
    default_message = "Provider credentials are missing."


class ProviderDisabled(ProviderError):
    code = "disabled"
    http_status = 403
    default_message = "This provider is disabled."


class ProviderNotEligible(ProviderError):
    code = "not_eligible"
    http_status = 403
    default_message = "This provider is not eligible for activation."


class ProviderAuthenticationError(ProviderError):
    code = "authentication_failed"
    http_status = 401
    default_message = "Provider authentication failed."


class ProviderRateLimitError(ProviderError):
    code = "rate_limited"
    http_status = 429
    retryable = True
    default_message = "The provider rate limit was reached."


class ProviderQuotaError(ProviderError):
    code = "quota_exceeded"
    http_status = 429
    default_message = "The provider quota or billing limit was reached."


class ProviderTimeoutError(ProviderError):
    code = "timeout"
    http_status = 504
    retryable = True
    default_message = "The provider request timed out."


class ProviderUnavailableError(ProviderError):
    code = "provider_unavailable"
    http_status = 502
    retryable = True
    default_message = "The provider is unavailable."


class ProviderResponseError(ProviderError):
    code = "invalid_response"
    http_status = 502
    default_message = "The provider returned an invalid response."
