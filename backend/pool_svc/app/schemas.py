from pydantic import BaseModel, Field
from typing import Optional
from uuid import UUID

class TopUpRequest(BaseModel):
    amount: int = Field(..., ge=100, le=100_000_00)
    idempotency_key: Optional[str] = None 

class WalletBalance(BaseModel):
    balance_minor: int
    currency: str = "MLC"

class PoolSummary(BaseModel):
    available_cash_minor: int
    active_principal_minor: int
    currency: str = "MLC"

class ContributionRequest(BaseModel):
    amount: int = Field(..., ge=100)
    idempotency_key: str

class WithdrawalRequest(BaseModel):
    amount: int = Field(..., ge=100)
    idempotency_key: str

class DisburseRequest(BaseModel):
    user_id: int = Field(..., ge=1)
    amount_minor: int = Field(..., ge=100)
    loan_id: Optional[UUID] = None
    idempotency_key: Optional[str] = Field(default=None, max_length=128)

class RepaymentRequest(BaseModel):
    user_id: int = Field(..., ge=1)
    amount_minor: int = Field(..., ge=1)
    principal_minor: Optional[int] = Field(default=None, ge=0)
    loan_id: Optional[UUID] = None
    idempotency_key: Optional[str] = Field(default=None, max_length=128)