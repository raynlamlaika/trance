from fastapi import Depends, HTTPException, Cookie
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt
import logging
from .config import settings

logger = logging.getLogger(__name__)

bearer = HTTPBearer(auto_error=False)

class User:
    def __init__(self, user_id: int, role: str, username: str = ""):
        self.user_id = user_id
        self.role = role
        self.username = username


def get_current_user(cookie : str = Cookie(default=None, alias="accessToken"),
                     creds: HTTPAuthorizationCredentials = Depends(bearer)):

    cred = cookie or (creds.credentials if creds else None)

    if cred is None:
        logger.warning("Authentication failed: missing token")
        raise HTTPException(401, "Missing token", headers={"WWW-Authenticate": "Bearer"})
    try:
        data = jwt.decode(
                cred,
                settings.SECRET_KEY,
                algorithms=[settings.JWT_ALGO],
                options={"require": ["exp", "id", "username"]},
        )
    except jwt.PyJWTError as exc:
        logger.warning("Authentication failed: invalid token (%s)", exc)
        raise HTTPException(401, "Invalid token", headers={"WWW-Authenticate": "Bearer"})

    username = data.get("username")
    if not isinstance(username, str) or not username.strip():
        logger.warning("Authentication failed: token has no username")
        raise HTTPException(401, "Invalid token", headers={"WWW-Authenticate": "Bearer"})

    return User(
        user_id=int(data["id"]),
        role=data.get("role", "user"),
        username=username,
    )



def get_current_admin_user(user: User = Depends(get_current_user)) -> User:
    if user.role != "admin":
        raise HTTPException(403, "Admin role required", headers={"WWW-Authenticate": "Bearer"})
    return user


def get_current_normal_user(user: User = Depends(get_current_user)) -> User:
    if user.role != "user" and user.role != "contributor":
        raise HTTPException(403, "User role required", headers={"WWW-Authenticate": "Bearer"})
    return user

def get_current_contributor_user(user: User = Depends(get_current_user)) -> User:
    if user.role != "contributor":
        raise HTTPException(403, "Contributor role required", headers={"WWW-Authenticate": "Bearer"})
    return user
def get_current_normal_or_contributor_user(user: User = Depends(get_current_user)) -> User:
    if user.role not in ["user", "contributor"]:
        raise HTTPException(403, "User or Contributor role required", headers={"WWW-Authenticate": "Bearer"})
    return user
