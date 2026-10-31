import uuid
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, DateTime, JSON, Index
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import declarative_base


base = declarative_base()

class CircleStatus:
    ACTIVE = "active"
    COMPLETED = "completed"


def new_uuid():
    return str(uuid.uuid4())


class Circle(base):
    __tablename__ = "circles"

    id = Column(UUID(as_uuid=False), primary_key=True, default=new_uuid)
    member_ids = Column(JSON, nullable=False)
    amount_minor = Column(Integer, nullable=False)
    cycle_time_days = Column(Integer, nullable=False)
    current_turn = Column(Integer, nullable=False, default=0)
    status = Column(String, nullable=False, default=CircleStatus.ACTIVE)
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    __table_args__ = (
        Index("ix_circles_status_created", "status", "created_at"),
    )
