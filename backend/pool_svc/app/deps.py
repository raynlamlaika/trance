from fastapi import Depends, HTTPException, Cookie
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt
from .config import settings

bearer = HTTPBearer(auto_error=False)

class User:
    def __init__(self, user_id: int, role: str, username: str = ""):
        self.user_id = user_id
        self.role = role
        self.username = username


def get_current_user(cookie : str = Cookie(default=None, alias="access_token"),
                     creds: HTTPAuthorizationCredentials = Depends(bearer)):


    cred = cookie or (creds.credentials if creds else None)

    if cred is None:
        raise HTTPException(401, "Missing token", headers={"WWW-Authenticate": "Bearer"})
    try:

        data = jwt.decode(
                cred,
                settings.SECRET_KEY,
                algorithms=[settings.JWT_ALGO],
                options={"require": ["exp", "user_id", "role"]},
        )
        
    except jwt.PyJWTError:
        raise HTTPException(401, "Invalid token", headers={"WWW-Authenticate": "Bearer"})

    return  User(user_id = int(data["user_id"]), role = data["role"], username = data.get("username", ""))



def get_current_admin_user(user: User = Depends(get_current_user)) -> User:
    if user.role != "admin":
        raise HTTPException(403, "Admin role required", headers={"WWW-Authenticate": "Bearer"})
    return user


def get_current_normal_user(user: User = Depends(get_current_user)) -> User:
    if user.role != "user":
        raise HTTPException(403, "User role required", headers={"WWW-Authenticate": "Bearer"})
    return user
