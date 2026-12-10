from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, Field, field_serializer
from typing import Optional


class CircleCreateRequest(BaseModel):
    circle_id: int
    name: str
    creator_id: int = Field(..., ge=1)
    creator_name: str
    data: list[dict]
    cycle_time: int = Field(..., ge=1, description="Days between turns")
    rounds: int = Field(..., ge=1, description="Full rotations before completion")
    amount: Decimal = Field(..., ge=1, max_digits=12, decimal_places=2)
    idempotency_key: Optional[str] = Field(default=None, max_length=128)


class CircleOut(BaseModel):
    id: int
    name: Optional[str] = None
    creator_id: Optional[int] = None
    creator_name: Optional[str] = None
    member_ids: list[int]
    member_usernames: list[str]
    amount_minor: Decimal
    cycle_time_days: int
    rounds: int = 1
    current_turn: int
    current_round: int = 1
    current_turn_name: Optional[str] = None
    status: str
    created_at: datetime
    completed_at: Optional[datetime] = None
    suspend_reason: Optional[str] = None
    currency: str = "MLC"

    @field_serializer("amount_minor")
    def serialize_amount(self, value):
        return float(value)


class MyCircleOut(BaseModel):
    """Circle representation returned to an authenticated member."""

    id: int
    name: Optional[str] = None
    creator_id: Optional[int] = None
    creator_name: Optional[str] = None
    member_ids: list[int]
    member_usernames: list[str]
    amount_minor: Decimal
    cycle_time_days: int
    rounds: int = 1
    current_turn: int
    current_round: int = 1
    current_turn_name: Optional[str] = None
    status: str
    created_at: datetime
    last_turn_at: datetime
    completed_at: Optional[datetime] = None
    pause_reason: Optional[str] = None
    suspend_reason: Optional[str] = None
    currency: str = "MLC"

    @field_serializer("amount_minor")
    def serialize_amount(self, value):
        return float(value)


class CircleRunResult(BaseModel):
    circle_id: int
    round: int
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
