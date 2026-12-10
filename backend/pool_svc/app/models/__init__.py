from app.models.base import base
from app.models.pool import Pool, PoolTransaction
from app.models.wallet import Wallet, WalletTransaction
from app.models.contribution import Contribution
from app.models.withdrawal import Withdrawal
from app.models.notification import Notification

# Type enums and constants
from enum import Enum


class PoolTransactionType:
    CONTRIBUTION = "CONTRIBUTION"
    WITHDRAWAL = "WITHDRAWAL"
    DISBURSEMENT = "DISBURSEMENT"
    REPAYMENT = "REPAYMENT"


class WithdrawalStatus(str, Enum):
    QUEUED = "QUEUED"
    SETTLED = "SETTLED"
    REJECTED = "REJECTED"


class WalletStatus(str, Enum):
    ACTIVE = "ACTIVE"
    FROZEN = "FROZEN"
    DELETED = "DELETED"


class ContributionStatus(str, Enum):
    ACTIVE = "ACTIVE"
    WITHDRAWN = "WITHDRAWN"


class WalletTransactionType(str, Enum):
    ALL = "ALL"
    TOPUP = "TOPUP"
    CONTRIBUTION = "CONTRIBUTION"
    WITHDRAWAL = "WITHDRAWAL"
    DISBURSEMENT = "DISBURSEMENT"
    REPAYMENT = "REPAYMENT"
    TRANSFER_OUT = "TRANSFER_OUT"
    TRANSFER_IN = "TRANSFER_IN"

    Types = {TOPUP, CONTRIBUTION, WITHDRAWAL, DISBURSEMENT, REPAYMENT, TRANSFER_OUT, TRANSFER_IN}

    @classmethod
    def match(cls, value: str = "ALL"):
        return value if value in cls.Types else None


__all__ = [
    "base", "Pool", "PoolTransaction", "Wallet", "WalletTransaction",
    "Contribution", "Withdrawal",
    "PoolTransactionType", "WithdrawalStatus", "WalletStatus",
    "ContributionStatus", "WalletTransactionType",
    "Notification",
]
