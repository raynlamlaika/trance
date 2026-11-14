import uuid
from datetime import datetime
from sqlalchemy import (
    Column, Index, Integer, String, DateTime, UniqueConstraint
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import declarative_base
from enum import Enum


base = declarative_base()

class WithdrawalStatus(str, Enum):
    QUEUED = "QUEUED"
    SETTLED = "SETTLED"
    REJECTED = "REJECTED"

class WalletStatus(str, Enum):
    ACTIVE = "ACTIVE"
    FROZEN = "FROZEN"


class ContributionStatus(str, Enum):
    ACTIVE = "ACTIVE"
    WITHDRAWN = "WITHDRAWN"

class PoolTransactionType:
    CONTRIBUTION = "CONTRIBUTION"
    WITHDRAWAL = "WITHDRAWAL"
    DISBURSEMENT = "DISBURSEMENT"
    REPAYMENT = "REPAYMENT"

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

def new_uuid():
    return str(uuid.uuid4())

class Wallet(base):
    __tablename__ = "wallets"

    user_id = Column(Integer, primary_key=True)
    username = Column(String, nullable=True)
    balance_minor = Column(Integer, nullable=False, default=0)
    contribution_active = Column(Integer, default=0)
    total_withdrawal_queued = Column(Integer, default=0)
    status = Column(String, nullable=False, default=WalletStatus.ACTIVE)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class WalletTransaction(base):
    __tablename__ = "wallet_transactions"

    __table_args__ = (
        Index("ix_wallet_transactions_user_created", "user_id", "created_at"),
        UniqueConstraint("user_id", "idem_key", name="uq_wallet_transactions_user_idem_key"),
    )

    id = Column(UUID(as_uuid=False), primary_key=True, default=new_uuid)
    user_id = Column(Integer, nullable=False)
    username = Column(String, nullable=True)
    type = Column(String, nullable=False)
    amount_minor = Column(Integer, nullable=False)
    reference_id = Column(UUID(as_uuid=False), nullable=True)
    idem_key = Column(String(128), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Pool(base):
    __tablename__="pool"

    id = Column(Integer, primary_key=True, default=1)
    available_cash_minor = Column(Integer, nullable=False, default=0)
    active_principal_minor = Column(Integer, nullable=False, default=0)
    created_at=Column(DateTime, default=datetime.utcnow)
    updated_at=Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class PoolTransaction(base):
    __tablename__ ="pool_transactions"

    __table_args__ = (
        Index("ix_pool_transactions_reference", "reference_id"),
    )

    id = Column(UUID(as_uuid=False), primary_key=True, default=new_uuid)
    user_id = Column(Integer, nullable=True)
    username = Column(String, nullable=True)
    type = Column(String, nullable=False)
    amount_minor = Column(Integer, nullable=False)
    reference_id = Column(UUID(as_uuid=False), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Contribution(base):
    __tablename__ = "contributions"

    __table_args__ = (
        Index("ix_contributions_user_created", "user_id", "created_at"),
        UniqueConstraint("user_id", "idem_key", name="uq_contributions_user_idem_key"),
    )

    id = Column(UUID(as_uuid=False), primary_key=True, default=new_uuid)
    user_id = Column(Integer, nullable=False)
    username = Column(String, nullable=True)
    amount_minor = Column(Integer, nullable=False)
    status = Column(String, nullable=False, default=ContributionStatus.ACTIVE)
    idem_key = Column(String(128), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    withdrawn_at = Column(DateTime, nullable=True)


class Withdrawal(base):
    __tablename__ ="withdrawals"
    __table_args__ = (

        Index("ix_withdrawals_status_created", "status", "created_at", "user_id"),
        Index("ix_withdrawals_user_created", "user_id", "created_at"),
        UniqueConstraint("user_id", "idem_key", name="uq_withdrawals_user_idem_key"),
    )

    id = Column(UUID(as_uuid=False), primary_key=True, default=new_uuid)
    user_id = Column(Integer, nullable=False)
    username = Column(String, nullable=True)
    amount_minor = Column(Integer, nullable=False)
    status = Column(String, nullable=False, default=WithdrawalStatus.QUEUED)
    idem_key = Column(String(128), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    settled_at = Column(DateTime, nullable=True)
