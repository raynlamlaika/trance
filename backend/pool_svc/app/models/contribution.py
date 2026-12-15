from datetime import datetime
from sqlalchemy import BigInteger, Column, Integer, String, DateTime, Index, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
import uuid

from app.models.base import base


def new_uuid():
    return str(uuid.uuid4())


class Contribution(base):
    __tablename__ = "contributions"

    __table_args__ = (
        Index("ix_contributions_user_created", "user_id", "created_at"),
        UniqueConstraint("user_id", "idem_key", name="uq_contributions_user_idem_key"),
    )

    id = Column(PG_UUID(as_uuid=False), primary_key=True, default=new_uuid)
    user_id = Column(Integer, nullable=False)
    username = Column(String, nullable=True)
    amount_minor = Column(BigInteger, nullable=False)
    status = Column(String, nullable=False, default="ACTIVE")
    idem_key = Column(String(128), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    withdrawn_at = Column(DateTime, nullable=True)
