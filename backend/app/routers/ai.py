import math
import time
from threading import Lock

from fastapi import APIRouter, Depends, HTTPException, status

from ..ai.exceptions import ProviderError
from ..ai.permissions import get_ai_admin, is_ai_admin
from ..ai.provider_health import provider_health
from ..ai.schemas import ProviderName, ProviderStatusOut, ProviderTestOut
from ..deps import get_current_user
from ..models import User


router = APIRouter(prefix="/ai", tags=["ai-providers"])

_TEST_WINDOW_SECONDS = 600.0
_TEST_MAX_REQUESTS = 5
_test_attempts: dict[str, list[float]] = {}
_test_attempts_lock = Lock()


def check_provider_test_rate_limit(user_id: str) -> None:
    now = time.monotonic()
    with _test_attempts_lock:
        attempts = [
            attempted_at
            for attempted_at in _test_attempts.get(user_id, [])
            if now - attempted_at < _TEST_WINDOW_SECONDS
        ]
        if len(attempts) >= _TEST_MAX_REQUESTS:
            retry_after = max(1, math.ceil(_TEST_WINDOW_SECONDS - (now - attempts[0])))
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Provider connectivity tests are rate limited. Try again later.",
                headers={"Retry-After": str(retry_after)},
            )
        attempts.append(now)
        _test_attempts[user_id] = attempts


@router.get("/providers/status", response_model=list[ProviderStatusOut])
def get_provider_status(user: User = Depends(get_current_user)) -> list[ProviderStatusOut]:
    return provider_health.list_status(administrator=is_ai_admin(user))


@router.post("/providers/{provider}/test", response_model=ProviderTestOut)
def test_provider_connectivity(
    provider: ProviderName,
    user: User = Depends(get_ai_admin),
) -> ProviderTestOut:
    check_provider_test_rate_limit(user.id)
    try:
        return provider_health.test_provider(provider)
    except ProviderError as error:
        raise HTTPException(
            status_code=error.http_status,
            detail=error.as_dict(),
        ) from error
