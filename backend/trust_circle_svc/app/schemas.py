from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field
from typing import Optional


class CircleCreateRequest(BaseModel):
    circle_id: int
    ids: list[int] = Field(..., min_length=2)
    cycle_time: int = Field(..., ge=1, description="Days between turns")
    amount: int = Field(..., ge=100)
    idempotency_key: Optional[str] = Field(default=None, max_length=128)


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
