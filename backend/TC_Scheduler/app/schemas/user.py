from pydantic import BaseModel, ConfigDict


class UserDeletedOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: int
    user_name: str
    status: str
