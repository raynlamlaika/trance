import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, Integer, DateTime
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import declarative_base


base = declarative_base()

class WithdrawalStatus:
    QUEUED = "QUEUED"
    SETTLED = "SETTLED"
    REJECTED = "REJECTED"

class ContributionStatus:
    ACTIVE = "ACTIVE"
    WITHDRAWN = "WITHDRAWN"

class PoolTransactionType:
    CONTRIBUTION = "CONTRIBUTION"
    WITHDRAWAL = "WITHDRAWAL"
    DISBURSEMENT = "DISBURSEMENT"
    REPAYMENT = "REPAYMENT"

class WalletTransactionType:
    TOPUP = "TOPUP"
    CONTRIBUTION = "CONTRIBUTION"
    WITHDRAWAL = "WITHDRAWAL"
    DISBURSEMENT = "DISBURSEMENT"
    REPAYMENT = "REPAYMENT"

def new_uuid():
    return str(uuid.uuid4())

class Wallet(base):
    __tablename__ = "wallets"

    user_id = Column(Integer, primary_key=True)
    balance_minor = Column(Integer, nullable=False, default=0)
    contribution_active = Column(Integer, default=0)
    total_withdrawal_queued = Column(Integer, default=0)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class WalletTransaction(base):
    __tablename__ = "wallet_transactions"

    id = Column(UUID(as_uuid=False), primary_key=True, default=new_uuid)
    user_id = Column(Integer, nullable=False, index=True)
    type = Column(String, nullable=False)     #--------------------------> TOPUP, CONTRIBUTION, WITHDRAWAL, DISBURSEMENT
    amount_minor = Column(Integer, nullable=False)
    reference_id = Column(UUID(as_uuid=False), nullable=True)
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

    id = Column(UUID(as_uuid=False), primary_key=True, default=new_uuid)
    type = Column(String, nullable=False) #----------------------------->  CONTRIBUTION, WITHDRAWAL, DISBURSEMENT, REPAYMENT
    amount_minor = Column(Integer, nullable=False)
    reference_id = Column(UUID(as_uuid=False), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Contribution(base):
    __tablename__ = "contributions"

    id = Column(UUID(as_uuid=False), primary_key=True, default=new_uuid)
    user_id = Column(Integer, nullable=False, index=True)
    amount_minor = Column(Integer, nullable=False)
    status = Column(String, nullable=False, default=ContributionStatus.ACTIVE) #---> ACTIVE, WITHDRAWN
    created_at = Column(DateTime, default=datetime.utcnow)
    withdrawn_at = Column(DateTime, nullable=True)


class Withdrawal(base):
    __tablename__ ="withdrawals"

    id = Column(UUID(as_uuid=False), primary_key=True, default=new_uuid)
    user_id = Column(Integer, nullable=False, index=True)
    amount_minor = Column(Integer, nullable=False)
    status = Column(String, nullable=False, default=WithdrawalStatus.QUEUED)  # -->  QUEUED, SETTLED, REJECTED
    created_at = Column(DateTime, default=datetime.utcnow)
    settled_at = Column(DateTime, nullable=True)
