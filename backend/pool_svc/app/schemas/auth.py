from pydantic import BaseModel, ConfigDict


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
