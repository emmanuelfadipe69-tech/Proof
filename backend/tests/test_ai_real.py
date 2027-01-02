"""Opt-in tests that make genuine requests to configured, permitted providers.

Set PROOF_REAL_AI_TEST=1 and provide the relevant backend credentials to run these.
They are skipped during the normal mocked test suite. No credentials are logged.
"""

import os

import pytest

from app.ai.exceptions import ProviderError
from app.ai.provider_config import configuration_state, get_provider_config
from app.ai.provider_registry import PROVIDER_NAMES, ProviderRegistry


pytestmark = pytest.mark.skipif(
    os.getenv("PROOF_REAL_AI_TEST") != "1",
    reason="Set PROOF_REAL_AI_TEST=1 to make real external provider requests",
)


@pytest.mark.parametrize("name", PROVIDER_NAMES)
def test_real_provider_connectivity(name):
    config = get_provider_config(name)
    state = configuration_state(config)
    if state != "ready":
        pytest.skip(f"{name} is not configured and permitted (state: {state})")

    provider = ProviderRegistry().get_provider(name)
    try:
        metadata = provider.check_connection()
    except ProviderError as error:
        pytest.fail(f"{name} genuine connectivity request failed with {error.code}")
    if not isinstance(metadata, dict):
        pytest.fail(f"{name} returned an unexpected connectivity metadata type")
