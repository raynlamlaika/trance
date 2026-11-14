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

class TopUpRequest(BaseModel):
    amount: int = Field(..., ge=100, le=1000_000_00)
    idempotency_key: Optional[str] = None

    @field_validator("amount", mode="before")
    @classmethod
    def multiply_amount(cls, v):
        return to_minor(v)

class WalletBalance(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    balance_minor: int
    contribution_active: int
    total_withdrawal_queued: int
    status: str
    currency: str = "MLC"

    @field_serializer("balance_minor", "contribution_active", "total_withdrawal_queued")
    def divide_amount(self, v):
        return to_major(v)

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

class WithdrawalRequest(BaseModel):
    amount: int = Field(..., ge=100)
    idempotency_key: str

    @field_validator("amount", mode="before")
    @classmethod
    def multiply_amount(cls, v):
        return to_minor(v)

class DisburseRequest(BaseModel):
    user_id: int = Field(..., ge=0)
    amount_minor: int = Field(..., ge=100)
    loan_id: Optional[UUID] = None
    idempotency_key: Optional[str] = Field(default=None, max_length=128)

    @field_validator("amount_minor", mode="before")
    @classmethod
    def multiply_amount(cls, v):
        return to_minor(v)

class RepaymentRequest(BaseModel):
    user_id: int = Field(..., ge=0)
    amount_minor: int = Field(..., ge=100)
    principal_minor: Optional[int] = Field(default=None, ge=100)
    loan_id: Optional[UUID] = None
    idempotency_key: Optional[str] = Field(default=None, max_length=128)

    @field_validator("amount_minor", "principal_minor", mode="before")
    @classmethod
    def multiply_amount(cls, v):
        return to_minor(v)


class TransferRequest(BaseModel):
    from_user_id: list[int] = Field(..., min_length=1)
    to_user_id: int = Field(..., ge=0)
    amount_minor: int = Field(..., ge=100)
    idempotency_key: Optional[str] = Field(default=None, max_length=128)

    @field_validator("amount_minor", mode="before")
    @classmethod
    def multiply_amount(cls, v):
        return to_minor(v)


class TransferOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    from_user_id: int
    to_user_id: int
    amount_minor: int
    currency: str = "MLC"

    @field_serializer("amount_minor")
    def divide_amount(self, v):
        return to_major(v)

class TopUpResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    user_id: int
    balance_minor: int
    currency: str = "MLC"
    transaction_id: Optional[UUID] = None

    @field_serializer("balance_minor")
    def divide_amount(self, v):
        return to_major(v)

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


class WalletTransactionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    user_id: int
    type: str
    amount_minor: int
    reference_id: Optional[UUID] = None
    created_at: datetime

    @field_serializer("amount_minor")
    def divide_amount(self, v):
        return to_major(v)

class DisbursementOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    user_id: int
    amount_minor: int
    balance_minor: int
    pool_available_cash_minor: int
    pool_active_principal_minor: int
    loan_id: Optional[UUID] = None

    @field_serializer(
        "amount_minor",
        "balance_minor",
        "pool_available_cash_minor",
        "pool_active_principal_minor",
    )
    def divide_amount(self, v):
        return to_major(v)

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
        "amount_minor",
        "principal_minor",
        "interest_minor",
        "balance_minor",
        "pool_available_cash_minor",
        "pool_active_principal_minor",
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
    status: Literal[
        SettlementStatus.DRAINED,
        SettlementStatus.NO_WALLETS,
        SettlementStatus.INSUFFICIENT_CASH,
        SettlementStatus.MAX_PAGES_REACHED,
    ]
    settled_count: int = 0
    batches: int = 0
