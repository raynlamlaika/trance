from datetime import datetime
from decimal import Decimal
from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, field_serializer, field_validator
from typing import Literal, Optional


class CircleStartData(BaseModel):
    members: list[str] = Field(min_length=2, max_length=20)
    turn: Literal[1]

    @field_validator("members")
    @classmethod
    def validate_members(cls, members: list[str]) -> list[str]:
        if any(not name.strip() for name in members) or len(set(members)) != len(members):
            raise ValueError("Members must have distinct, non-empty usernames")
        return members


class CircleCreateRequest(BaseModel):
    circle_id: int
    data: CircleStartData | list[dict]
    cycle_time: int = Field(..., ge=1, description="Days between turns")
    amount: Decimal = Field(..., ge=1, max_digits=12, decimal_places=2)
    idempotency_key: Optional[str] = Field(default=None, max_length=128)
    started_at: AwareDatetime | None = None

    @field_validator("data")
    @classmethod
    def validate_data(cls, v: CircleStartData | list[dict]) -> CircleStartData | list[dict]:
        if isinstance(v, CircleStartData):
            return v
        if not v:
            raise ValueError("At least one member is required")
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
    amount_minor: Decimal
    cycle_time_days: int
    current_turn: int
    status: str
    created_at: datetime
    completed_at: Optional[datetime] = None
    currency: str = "MLC"

    @field_serializer("amount_minor")
    def serialize_amount(self, value):
        return float(value)


class CircleRunResult(BaseModel):
    circle_id: int
    turn: int
    collector_id: int
    payers: list[int]
    amount: Decimal
    completed: bool
    currency: str = "MLC"

    @field_serializer("amount")
    def serialize_amount(self, value):
        return float(value)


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
