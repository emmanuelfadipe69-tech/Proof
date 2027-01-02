from fastapi import Depends, HTTPException, status

from ..config import settings
from ..deps import get_current_user
from ..models import User


def is_ai_admin(user: User) -> bool:
    return user.id.lower() in settings.ai_admin_user_ids


def get_ai_admin(user: User = Depends(get_current_user)) -> User:
    if not is_ai_admin(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required for provider diagnostics",
        )
    return user
