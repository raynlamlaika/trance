"""JWT authentication for the user-facing scheduler API.

The scheduler shares ``JWT_SECRET`` with the auth service. Access tokens are
verified locally (no network round-trip) and reduced to the fields the router
needs: the authenticated user's id, username and role.
"""

import jwt
from fastapi import Header, HTTPException, status

from app.config import settings


def _unauthorized(detail: str) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_user(authorization: str | None = Header(default=None)) -> dict:
    """FastAPI dependency that resolves the caller from a Bearer access token."""
    if not settings.JWT_SECRET:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="JWT_SECRET is not configured",
        )

    if not authorization or not authorization.startswith("Bearer "):
        raise _unauthorized("Missing bearer token")

    token = authorization[len("Bearer ") :].strip()
    if not token:
        raise _unauthorized("Missing bearer token")

    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET,
            algorithms=[settings.JWT_ALGO],
        )
    except jwt.PyJWTError:
        raise _unauthorized("Invalid or expired token") from None

    token_type = payload.get("tokenType") or payload.get("type") or "access"
    if token_type != "access":
        raise _unauthorized("Invalid token type")

    try:
        user_id = int(payload.get("id") or payload.get("sub"))
    except (TypeError, ValueError):
        raise _unauthorized("Invalid token payload") from None
    if user_id < 1:
        raise _unauthorized("Invalid token payload")

    return {
        "user_id": user_id,
        "username": payload.get("username") or "",
        "role": payload.get("role") or "",
    }
