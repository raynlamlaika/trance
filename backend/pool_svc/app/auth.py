from datetime import datetime, timedelta, timezone
from typing import Annotated

import jwt
from fastapi import APIRouter, Cookie, Depends, HTTPException, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, ConfigDict
from .config import settings

SECRET_KEY = settings.SECRET_KEY
ALGORITHM = settings.JWT_ALGO
ACCESS_TOKEN_EXPIRE_MINUTES = settings.ACCESS_TOKEN_EXPIRE_MINUTES
REFRESH_TOKEN_EXPIRE_MINUTES = settings.REFRESH_TOKEN_EXPIRE_MINUTES

COOKIE_NAME = settings.AUTH_COOKIE_NAME
REFRESH_COOKIE_NAME = settings.AUTH_REFRESH_COOKIE_NAME
COOKIE_MAX_AGE = ACCESS_TOKEN_EXPIRE_MINUTES * 60
REFRESH_COOKIE_MAX_AGE = REFRESH_TOKEN_EXPIRE_MINUTES * 60
COOKIE_SECURE = settings.AUTH_COOKIE_SECURE.lower() == "true"
COOKIE_SAMESITE = settings.AUTH_COOKIE_SAMESITE

router = APIRouter(tags=["auth"])

bearer_scheme = HTTPBearer(auto_error=False)


def unauthorized(detail: str) -> HTTPException:
    return HTTPException(
        status_code=401,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


class UserPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    role: str = "user"


class TokenRequest(BaseModel):
    user_id: int
    role: str = "user"
    username: str


class Token(BaseModel):
    accessToken: str
    refreshToken: str
    token_type: str = "bearer"


class AccessToken(BaseModel):
    accessToken: str
    token_type: str = "bearer"


class RefreshRequest(BaseModel):
    refreshToken: str


# USERS: list[int] = []


# def add_user(user_id: int) -> int:
#     if user_id not in USERS:
#         USERS.append(user_id)
#     return user_id


def create_access_token(user_id: int, role: str = "user", username: str = "") -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "user_id": str(user_id),
        "role": role,
        "username": username,
        "type": "access",
        "iat": now,
        "exp": now + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
    }
    return str(jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM))


def create_refresh_token(user_id: int, role: str = "user", username: str = "") -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "user_id": str(user_id),
        "role": role,
        "username": username,
        "type": "refresh",
        "iat": now,
        "exp": now + timedelta(minutes=REFRESH_TOKEN_EXPIRE_MINUTES),
    }
    return str(jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM))


def decode_token(token: str) -> dict:
    try:
        return jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
            options={"require": ["exp", "user_id"]},
        )
    except jwt.ExpiredSignatureError as exc:
        raise unauthorized("Token expired") from exc
    except jwt.InvalidTokenError as exc:
        raise unauthorized("Invalid token") from exc


def get_current_user(
    cookie_token: Annotated[str | None, Cookie(alias=COOKIE_NAME)] = None,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)] = None,
) -> UserPublic:
    token = cookie_token or (credentials.credentials if credentials else None)
    if token is None:
        raise unauthorized("Missing token")
    payload = decode_token(token)
    if payload.get("type") != "access":
        raise unauthorized("Invalid token type")
    try:
        user_id = int(payload["user_id"])
    except (TypeError, ValueError) as exc:
        raise unauthorized("Invalid token subject") from exc
    # if user_id not in USERS:
    #     raise unauthorized("Unknown user")
    return UserPublic(id=user_id)


CurrentUser = Annotated[UserPublic, Depends(get_current_user)]


@router.post("/token")  # , response_model=Token  include_in_schema=False
# def issue_token(payload: TokenRequest, response: Response) : #-> Token:
#     # print(payload.user_id, payload.role, payload.username)
#     access_token = create_access_token(payload.user_id, role=payload.role, username=payload.username)
#     refresh_token = create_refresh_token(payload.user_id, role=payload.role, username=payload.username)
def issue_token(user_id: int, role : str, username: str, response: Response) : #-> Token:
    # print(payload.user_id, payload.role, payload.username)
    access_token = create_access_token(user_id, role=role, username=username)
    refresh_token = create_refresh_token(user_id, role=role, username=username)
    response.set_cookie(
        key=COOKIE_NAME,
        value=access_token,
        max_age=COOKIE_MAX_AGE,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        path="/",
    )
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        max_age=REFRESH_COOKIE_MAX_AGE,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        path="/token/refresh",
    )
    return Token(accessToken=access_token, refreshToken=refresh_token)
    # return Token(                                                                                                                                                    
    #    accessToken=str(access_token),                                                                                                                                 
    #    refreshToken=str(refresh_token),                                                                                                                               
    #  )
    return "qqqq"


@router.post("/token/refresh", response_model=AccessToken)  #  include_in_schema=False
def refresh_token(
    response: Response,
    payload: RefreshRequest | None = None,
    refresh_cookie: Annotated[str | None, Cookie(alias=REFRESH_COOKIE_NAME)] = None,
) -> AccessToken:
    token = refresh_cookie or (payload.refreshToken if payload else None)
    if token is None:
        raise unauthorized("Missing refresh token")
    data = decode_token(token)
    if data.get("type") != "refresh":
        raise unauthorized("Invalid token type")
    try:
        user_id = int(data["user_id"])
    except (TypeError, ValueError) as exc:
        raise unauthorized("Invalid token subject") from exc
    access_token = create_access_token(
        user_id, role=data.get("role", "user"), username=data.get("username", "")
    )
    response.set_cookie(
        key=COOKIE_NAME,
        value=access_token,
        max_age=COOKIE_MAX_AGE,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        path="/",
    )
    return AccessToken(accessToken=str(access_token))
