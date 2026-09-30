from pydantic import BaseModel, Field
from typing import Optional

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