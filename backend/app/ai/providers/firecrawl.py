from typing import Any

from ..exceptions import (
    ProviderResponseError,
    ProviderUnavailableError,
)
from ..provider_config import ProviderConfig, ensure_provider_ready
from ..schemas import ScrapedPage, SourceResult
from .base import (
    deduplicate_sources,
    run_with_retries,
    utc_now,
    validate_http_url,
)


def _value(item: Any, key: str, default=None):
    if isinstance(item, dict):
        return item.get(key, default)
    return getattr(item, key, default)


def _items(response: Any, key: str) -> list[Any]:
    value = _value(response, key, []) or []
    if isinstance(value, dict):
        value = value.get("results", [])
    return list(value) if isinstance(value, (list, tuple)) else []


class FirecrawlProvider:
    def __init__(self, config: ProviderConfig) -> None:
        self.config = config
        self._client = None
        self.last_metadata: dict[str, object] = {}

    def _get_client(self):
        ensure_provider_ready(self.config)
        if self._client is not None:
            return self._client
        try:
            from firecrawl import Firecrawl
        except ImportError as error:
            unavailable = ProviderUnavailableError(provider=self.config.name)
            unavailable.retryable = False
            raise unavailable from error
        try:
            self._client = Firecrawl(
                api_key=self.config.api_key,
                timeout=self.config.timeout_seconds,
                max_retries=0,
            )
        except Exception as error:
            from .base import map_provider_exception

            raise map_provider_exception(self.config.name, error) from error
        return self._client

    def _request_search(self, query: str, limit: int) -> tuple[list[SourceResult], dict[str, object]]:
        response = self._get_client().search(
            query,
            limit=limit,
            timeout=max(1, int(self.config.timeout_seconds)),
        )
        if _value(response, "success", True) is False or _value(response, "error"):
            raise ProviderUnavailableError(provider=self.config.name)
        raw_items = _items(response, "web")
        sources: list[SourceResult] = []
        for item in raw_items:
            url = _value(item, "url")
            if not url:
                raise ProviderResponseError(provider=self.config.name)
            try:
                validate_http_url(url)
            except ValueError as error:
                raise ProviderResponseError(provider=self.config.name) from error
            sources.append(
                SourceResult(
                    url=url,
                    title=_value(item, "title"),
                    description=_value(item, "description"),
                    publication_date=(
                        _value(item, "published_time")
                        or _value(item, "publication_date")
                        or _value(item, "date")
                    ),
                    retrieved_at=utc_now(),
                    metadata={"provider": self.config.name},
                )
            )
        sources = deduplicate_sources(sources)
        metadata = {
            "execution": {"provider": self.config.name, "operation": "search"},
            "usage": {"results": len(sources)},
            "retrieved_at": utc_now().isoformat(),
        }
        self.last_metadata = metadata
        return sources, metadata

    def search(self, query: str, limit: int = 5) -> list[SourceResult]:
        ensure_provider_ready(self.config)
        query = query.strip()
        if not query or len(query) > 200:
            raise ValueError("Search query must contain between 1 and 200 characters")
        limit = max(1, min(int(limit), 10))

        def operation():
            sources, _ = self._request_search(query, limit)
            return sources

        return run_with_retries(
            operation,
            provider=self.config.name,
            max_retries=self.config.max_retries,
        )

    def scrape(self, url: str) -> ScrapedPage:
        ensure_provider_ready(self.config)
        try:
            validate_http_url(url)
        except ValueError as error:
            raise ValueError(str(error)) from error

        def operation():
            response = self._get_client().scrape(
                url,
                formats=["markdown"],
                only_main_content=True,
                timeout=max(1, int(self.config.timeout_seconds)),
            )
            metadata_value = _value(response, "metadata", {}) or {}
            metadata_error = _value(metadata_value, "error")
            status_code = _value(metadata_value, "status_code")
            if (
                _value(response, "success", True) is False
                or _value(response, "error")
                or metadata_error
                or (isinstance(status_code, int) and status_code >= 400)
            ):
                raise ProviderUnavailableError(provider=self.config.name)
            content = (
                _value(response, "markdown")
                or _value(response, "content")
                or _value(response, "html")
            )
            if not content or not str(content).strip():
                raise ProviderResponseError(provider=self.config.name)
            content = str(content)
            truncated = len(content) > 100000
            if truncated:
                content = content[:100000]
            title = _value(response, "title") or _value(metadata_value, "title")
            publication_date = (
                _value(metadata_value, "published_time")
                or _value(metadata_value, "dc_date")
                or _value(metadata_value, "dc_date_created")
                or _value(metadata_value, "modified_time")
            )
            metadata = {"provider": self.config.name, "truncated": str(truncated).lower()}
            final_url = _value(response, "url") or _value(metadata_value, "source_url")
            if final_url and final_url != url:
                metadata["final_url"] = final_url
            if status_code is not None:
                metadata["status_code"] = str(status_code)
            page = ScrapedPage(
                url=url,
                title=title,
                content=content,
                publication_date=publication_date,
                retrieved_at=utc_now(),
                metadata=metadata,
            )
            self.last_metadata = {
                "execution": {"provider": self.config.name, "operation": "scrape"},
                "usage": {"characters": len(content)},
                "retrieved_at": page.retrieved_at.isoformat(),
            }
            return page

        return run_with_retries(
            operation,
            provider=self.config.name,
            max_retries=self.config.max_retries,
        )

    def check_connection(self) -> dict[str, object]:
        ensure_provider_ready(self.config)

        def operation():
            _, metadata = self._request_search("Proof provider connectivity check", 1)
            return metadata

        return run_with_retries(
            operation,
            provider=self.config.name,
            max_retries=self.config.max_retries,
        )
