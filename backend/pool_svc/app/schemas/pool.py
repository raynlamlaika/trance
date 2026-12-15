from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator
from typing import Optional
from uuid import UUID

from app.schemas.money import to_whole_minor


def to_major(v):
    if v is None:
        return v
    return v / 100


class PoolSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    available_cash_minor: int
    active_principal_minor: int
    currency: str = "MLC"

    @field_serializer("available_cash_minor", "active_principal_minor")
    def divide_amount(self, v):
        return to_major(v)


class ContributionRequest(BaseModel):
    amount: int = Field(..., ge=100, le=10_000_000_00)
    idempotency_key: str = Field(..., min_length=1, max_length=128)

    @field_validator("amount", mode="before")
    @classmethod
    def multiply_amount(cls, v):
        return to_whole_minor(v)


class ContributionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    user_id: int
    amount_minor: int
    status: str
    created_at: datetime
    withdrawn_at: Optional[datetime] = None

    @field_serializer("amount_minor")
    def divide_amount(self, v):
        return to_major(v)


class WithdrawalRequest(BaseModel):
    amount: int = Field(..., ge=100, le=10_000_000_00)
    idempotency_key: str = Field(..., min_length=1, max_length=128)

    @field_validator("amount", mode="before")
    @classmethod
    def multiply_amount(cls, v):
        return to_whole_minor(v)


class WithdrawalOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    user_id: int
    username: Optional[str] = None
    amount_minor: int
    status: str
    created_at: datetime
    settled_at: Optional[datetime] = None

    @field_serializer("amount_minor")
    def divide_amount(self, v):
        return to_major(v)
