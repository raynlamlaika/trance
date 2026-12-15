from datetime import datetime
from sqlalchemy import BigInteger, Column, Integer, String, DateTime, Index
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
import uuid

from app.models.base import base


def new_uuid():
    return str(uuid.uuid4())


class Pool(base):
    __tablename__ = "pool"

    id = Column(Integer, primary_key=True, default=1)
    available_cash_minor = Column(BigInteger, nullable=False, default=0)
    active_principal_minor = Column(BigInteger, nullable=False, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class PoolTransaction(base):
    __tablename__ = "pool_transactions"

    __table_args__ = (
        Index("ix_pool_transactions_reference", "reference_id"),
    )

    id = Column(PG_UUID(as_uuid=False), primary_key=True, default=new_uuid)
    user_id = Column(Integer, nullable=True)
    username = Column(String, nullable=True)
    type = Column(String, nullable=False)
    amount_minor = Column(BigInteger, nullable=False)
    reference_id = Column(PG_UUID(as_uuid=False), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
