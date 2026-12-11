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


class DisburseRequest(BaseModel):
    user_id: int = Field(..., ge=0)
    username: Optional[str] = None
    amount_minor: int = Field(..., ge=100)
    loan_id: Optional[UUID] = None
    idempotency_key: Optional[str] = Field(default=None, max_length=128)

    @field_validator("amount_minor", mode="before")
    @classmethod
    def multiply_amount(cls, v):
        return to_minor(v)


class DisbursementOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    user_id: int
    amount_minor: int
    balance_minor: int
    pool_available_cash_minor: int
    pool_active_principal_minor: int
    loan_id: Optional[UUID] = None

    @field_serializer(
        "amount_minor", "balance_minor",
        "pool_available_cash_minor", "pool_active_principal_minor",
    )
    def divide_amount(self, v):
        return to_major(v)


class RepaymentRequest(BaseModel):
    user_id: int = Field(..., ge=0)
    username: Optional[str] = None
    amount_minor: int = Field(..., ge=100)
    principal_minor: Optional[int] = Field(default=None, ge=100)
    loan_id: Optional[UUID] = None
    idempotency_key: Optional[str] = Field(default=None, max_length=128)

    @field_validator("amount_minor", "principal_minor", mode="before")
    @classmethod
    def multiply_amount(cls, v):
        return to_minor(v)


class RepaymentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    user_id: int
    amount_minor: int
    principal_minor: int
    interest_minor: int
    balance_minor: int
    pool_available_cash_minor: int
    pool_active_principal_minor: int
    loan_id: Optional[UUID] = None

    @field_serializer(
        "amount_minor", "principal_minor",
        "interest_minor", "balance_minor",
        "pool_available_cash_minor", "pool_active_principal_minor",
    )
    def divide_amount(self, v):
        return to_major(v)


class SettlementStatus:
    DRAINED = "drained"
    NO_WALLETS = "no_wallets"
    INSUFFICIENT_CASH = "insufficient_cash"
    MAX_PAGES_REACHED = "max_pages_reached"


class SettlementResult(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    status: str
    settled_count: int = 0
    batches: int = 0


class PoolTransactionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    user_id: Optional[int] = None
    username: Optional[str] = None
    type: str
    amount_minor: int
    reference_id: Optional[UUID] = None
    created_at: datetime

    @field_serializer("amount_minor")
    def divide_amount(self, v):
        return to_major(v)
