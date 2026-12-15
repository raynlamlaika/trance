from datetime import datetime
from sqlalchemy import BigInteger, Column, Integer, String, DateTime, Index, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
import uuid

from app.models.base import base


def new_uuid():
    return str(uuid.uuid4())


class Wallet(base):
    __tablename__ = "wallets"

    user_id = Column(Integer, primary_key=True)
    username = Column(String, nullable=True)
    balance_minor = Column(BigInteger, nullable=False, default=0)
    contribution_active = Column(BigInteger, default=0)
    member_since = Column(DateTime, nullable=True, default=None)
    total_withdrawal_queued = Column(BigInteger, default=0)
    status = Column(String, nullable=False, default="ACTIVE")
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class WalletTransaction(base):
    __tablename__ = "wallet_transactions"

    __table_args__ = (
        Index("ix_wallet_transactions_user_created", "user_id", "created_at"),
        UniqueConstraint("user_id", "idem_key", name="uq_wallet_transactions_user_idem_key"),
    )

    id = Column(PG_UUID(as_uuid=False), primary_key=True, default=new_uuid)
    user_id = Column(Integer, nullable=False)
    username = Column(String, nullable=True)
    type = Column(String, nullable=False)
    amount_minor = Column(BigInteger, nullable=False)
    reference_id = Column(PG_UUID(as_uuid=False), nullable=True)
    idem_key = Column(String(128), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
