import os
from datetime import datetime, timedelta, timezone
from typing import Annotated

import jwt
from fastapi import APIRouter, Cookie, Depends, HTTPException, Response, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, ConfigDict

SECRET_KEY = "buciewh74hb947&nruvnorvnrov88849Y&G&hhh" # os.environ.get("JWT_SECRET", "buciewh74hb947&Y&G&hhh")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.environ.get("ACCESS_TOKEN_EXPIRE_MINUTES", "150"))

COOKIE_NAME = os.environ.get("AUTH_COOKIE_NAME", "access_token")
COOKIE_MAX_AGE = ACCESS_TOKEN_EXPIRE_MINUTES * 60
COOKIE_SECURE = os.environ.get("AUTH_COOKIE_SECURE", "false").lower() == "true"
COOKIE_SAMESITE = os.environ.get("AUTH_COOKIE_SAMESITE", "lax")

router = APIRouter(tags=["auth"])

bearer_scheme = HTTPBearer(auto_error=False)
unauthorized = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Could not validate credentials",
    headers={"WWW-Authenticate": "Bearer"},
)


class UserPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int


class TokenRequest(BaseModel):
    user_id: int


class Token(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    access_token: str
    token_type: str = "bearer"


USERS: list[int] = []


def add_user(user_id: int) -> int:
    if user_id not in USERS:
        USERS.append(user_id)
    return user_id


def create_access_token(user_id: int) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "role": "user",
        "type": "access",
        "iat": now,
        "exp": now + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decode_token(token: str) -> dict:
    try:
        return jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
            options={"require": ["exp", "sub"]},
        )
    except jwt.ExpiredSignatureError as exc:
        raise unauthorized from exc
    except jwt.InvalidTokenError as exc:
        raise unauthorized from exc


def get_current_user(
    cookie_token: Annotated[str | None, Cookie(alias=COOKIE_NAME)] = None,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)] = None,
) -> UserPublic:
    token = cookie_token or (credentials.credentials if credentials else None)
    if token is None:
        raise unauthorized
    payload = decode_token(token)
    if payload.get("type") != "access":
        raise unauthorized
    try:
        user_id = int(payload["sub"])
    except (TypeError, ValueError) as exc:
        raise unauthorized from exc
    if user_id not in USERS:
        raise unauthorized
    return UserPublic(id=user_id)


CurrentUser = Annotated[UserPublic, Depends(get_current_user)]


@router.post("/token", response_model=Token)
def issue_token(payload: TokenRequest, response: Response) -> Token:
    if payload.user_id not in USERS:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unknown user_id",
            headers={"WWW-Authenticate": "Bearer"},
        )
    token = create_access_token(payload.user_id)
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        max_age=COOKIE_MAX_AGE,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        path="/",
    )
    return Token(access_token=token)
