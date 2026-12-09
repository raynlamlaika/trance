import logging

import httpx
from fastapi import HTTPException

from app.config import settings

logger = logging.getLogger(__name__)

USERNAME_ENDPOINT = "/auth/internal/users/{user_id}/username"

_client = httpx.Client(base_url=settings.AUTH_BASE_URL, timeout=5.0)


def fetch_user_identity(user_id: int) -> dict:
    endpoint = USERNAME_ENDPOINT.format(user_id=user_id)

    try:
        response = _client.get(endpoint)
    except httpx.RequestError as exc:
        logger.warning("Auth username lookup failed for user=%s: %s", user_id, exc)
        raise HTTPException(503, "Auth service unavailable") from exc

    if response.status_code == 404:
        raise HTTPException(404, "User not found")

    if response.status_code >= 400:
        logger.warning(
            "Auth username lookup rejected for user=%s: %s %s",
            user_id, response.status_code, response.text,
        )
        raise HTTPException(503, "Auth service error")

    try:
        data = response.json()
    except ValueError as exc:
        raise HTTPException(503, "Auth service returned invalid data") from exc

    if data.get("status") == "deleted":
        raise HTTPException(409, "Account is deleted")

    username = data.get("username")
    if not username:
        raise HTTPException(503, "Auth service returned invalid user data")

    return {
        "username": username,
        "status": data.get("status"),
    }
