from threading import RLock

from ..config import settings
from .provider_config import ProviderConfig, get_provider_config


PROVIDER_NAMES = ("claude", "firecrawl", "gemini")


class ProviderRegistry:
    """Lazily constructs provider adapters without making network requests."""

    def __init__(self, settings_obj=None) -> None:
        self.settings = settings_obj or settings
        self._providers = {}
        self._lock = RLock()

    def get_config(self, name: str) -> ProviderConfig:
        if name not in PROVIDER_NAMES:
            raise ValueError(f"Unknown provider: {name}")
        return get_provider_config(name, self.settings)

    def get_provider(self, name: str):
        if name not in PROVIDER_NAMES:
            raise ValueError(f"Unknown provider: {name}")
        with self._lock:
            if name in self._providers:
                return self._providers[name]
            config = self.get_config(name)
            if name == "claude":
                from .providers.claude import ClaudeProvider

                provider = ClaudeProvider(config)
            elif name == "firecrawl":
                from .providers.firecrawl import FirecrawlProvider

                provider = FirecrawlProvider(config)
            else:
                from .providers.gemini import GeminiProvider

                provider = GeminiProvider(config)
            self._providers[name] = provider
            return provider

    def configs(self) -> dict[str, ProviderConfig]:
        return {name: self.get_config(name) for name in PROVIDER_NAMES}


registry = ProviderRegistry()
