from datetime import datetime
from decimal import Decimal, InvalidOperation
from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator
from typing import Optional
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


class PoolSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    available_cash_minor: int
    active_principal_minor: int
    currency: str = "MLC"

    @field_serializer("available_cash_minor", "active_principal_minor")
    def divide_amount(self, v):
        return to_major(v)


class ContributionRequest(BaseModel):
    amount: int = Field(..., ge=100)
    idempotency_key: str

    @field_validator("amount", mode="before")
    @classmethod
    def multiply_amount(cls, v):
        return to_minor(v)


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
    amount: int = Field(..., ge=100)
    idempotency_key: str

    @field_validator("amount", mode="before")
    @classmethod
    def multiply_amount(cls, v):
        return to_minor(v)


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
