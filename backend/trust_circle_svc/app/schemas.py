from datetime import datetime
from decimal import Decimal, InvalidOperation
from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator
from typing import Literal, Optional
from uuid import UUID


def to_minor(v):
    if v is None:
        return v
    try:
        return int(Decimal(str(v)) * 100)
    except (InvalidOperation, ValueError, TypeError, OverflowError):
        raise ValueError("must be a number!!")


def to_major(v):
    if v is None:
        return v
    return v / 100


class CircleCreateRequest(BaseModel):
    ids: list[int] = Field(..., min_length=2)
    cycle_time: int = Field(..., ge=1, description="Days between turns")
    amount: int = Field(..., ge=100)
    idempotency_key: Optional[str] = Field(default=None, max_length=128)

    @field_validator("amount", mode="before")
    @classmethod
    def multiply_amount(cls, v):
        return to_minor(v)


class CircleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    member_ids: list[int]
    amount_minor: int
    cycle_time_days: int
    current_turn: int
    status: str
    created_at: datetime
    completed_at: Optional[datetime] = None
    currency: str = "MLC"

    @field_serializer("amount_minor")
    def divide_amount(self, v):
        return to_major(v)


class CircleRunResult(BaseModel):
    circle_id: UUID
    turn: int
    collector_id: int
    payers: list[int]
    amount: int
    completed: bool
    currency: str = "MLC"

    @field_serializer("amount")
    def divide_amount(self, v):
        return to_major(v)


class RunDueResult(BaseModel):
    processed: int
    circles: list[CircleRunResult]
    currency: str = "MLC"


class TransferRequest(BaseModel):
    from_user_id: int = Field(..., ge=0)
    to_user_id: int = Field(..., ge=0)
    amount_minor: int = Field(..., ge=100)
    idempotency_key: Optional[str] = Field(default=None, max_length=128)

    @field_validator("amount_minor", mode="before")
    @classmethod
    def multiply_amount(cls, v):
        return to_minor(v)


class TransferOut(BaseModel):
    from_user_id: int
    to_user_id: int
    amount_minor: int
    currency: str = "MLC"

    @field_serializer("amount_minor")
    def divide_amount(self, v):
        return to_major(v)

