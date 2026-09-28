import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, Integer, DateTime
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import declarative_base, relationship
from .db import engine


base = declarative_base()

def new_uuid():
    return str(uuid.uuid4())

class Wallet(base):
    __tablename__ = "wallets"
    user_id = Column(Integer, primary_key=True)
    balance_minor = Column(Integer, nullable=False, default=0)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class WalletTransaction(base):
    __tablename__ = "wallet_transactions"
    id = Column(UUID(as_uuid=False), primary_key=True, default=new_uuid)
    user_id = Column(Integer, nullable=False, index=True)
    type = Column(String, nullable=False)
    amount_minor = Column(Integer, nullable=False)
    reference_id = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

base.metadata.create_all(bind=engine)