from fastapi import Depends, HTTPException, Cookie
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt
from .config import settings

bearer = HTTPBearer(auto_error=False)

class User:
    def __init__(self, user_id: int, role: str):
        self.user_id = user_id
        self.role = role


def get_current_user(cookie : str = Cookie(default=None, alias="access_token"), creds: HTTPAuthorizationCredentials = Depends(bearer)):

    cred = cookie or (creds.credentials if creds else None)
    # print(f"this ---------------------    {cred}")
    if cred is None:
        raise HTTPException(401, "Missing token")
    try:
        # print(settings.jwt_pubkey)
        # print(settings.jwt_algo)
        data = jwt.decode(
                cred,
                settings.jwt_pubkey,
                algorithms=[settings.jwt_algo],
                options={"require": ["exp", "sub"]},
        )
        
    except jwt.PyJWTError:
        raise HTTPException(401, "Invalid token")

    return User(user_id = int(data["sub"]), role = data["role"])

