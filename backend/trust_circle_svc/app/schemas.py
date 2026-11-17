from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator
from typing import Optional


class CircleCreateRequest(BaseModel):
    circle_id: int
    data: list[dict] = Field(..., min_length=1, description="List of {user_id: username} dicts")
    cycle_time: int = Field(..., ge=1, description="Days between turns")
    amount: int = Field(..., ge=1)
    idempotency_key: Optional[str] = Field(default=None, max_length=128)

    @field_validator("data")
    @classmethod
    def validate_data(cls, v: list[dict]) -> list[dict]:
        for entry in v:
            if not isinstance(entry, dict) or len(entry) != 1:
                raise ValueError("Each data entry must be a single-key dict: {user_id: username}")
            user_id_str, username = next(iter(entry.items()))
            if not str(user_id_str).isdigit():
                raise ValueError(f"User id key must be numeric: {user_id_str!r}")
            if not isinstance(username, str) or not username.strip():
                raise ValueError(f"Username must be a non-empty string for user {user_id_str}")
        return v


class CircleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    member_ids: list[int]
    amount_minor: int
    cycle_time_days: int
    current_turn: int
    status: str
    created_at: datetime
    completed_at: Optional[datetime] = None
    currency: str = "MLC"


class CircleRunResult(BaseModel):
    circle_id: int
    turn: int
    collector_id: int
    payers: list[int]
    amount: int
    completed: bool
    currency: str = "MLC"


class RunDueResult(BaseModel):
    processed: int
    circles: list[CircleRunResult]
    currency: str = "MLC"


class TransferRequest(BaseModel):
    from_user_id: list[int] = Field(..., min_length=1)
    to_user_id: int = Field(..., ge=0)
    amount_minor: int = Field(..., ge=100)
    idempotency_key: Optional[str] = Field(default=None, max_length=128)


class TransferOut(BaseModel):
    from_user_id: int
    to_user_id: int
    amount_minor: int
    currency: str = "MLC"
