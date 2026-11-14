from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, DateTime, JSON, Index
)
from sqlalchemy.orm import declarative_base


base = declarative_base()

class CircleStatus:
    ACTIVE = "active"
    PAUSED = "paused"
    COMPLETED = "completed"


class Circle(base):
    __tablename__ = "circles"

    id = Column(Integer, primary_key=True)
    member_ids = Column(JSON, nullable=False)
    member_usernames = Column(JSON, nullable=False)
    amount_minor = Column(Integer, nullable=False)
    cycle_time_days = Column(Integer, nullable=False)
    current_turn = Column(Integer, nullable=False, default=0)
    status = Column(String, nullable=False, default=CircleStatus.ACTIVE)
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    last_turn_at = Column(DateTime, nullable=False)
    paused_at = Column(DateTime, nullable=True)
    resumed_at = Column(DateTime, nullable=True)
    pause_reason = Column(String, nullable=True)

    __table_args__ = (
        Index("ix_circles_status_created", "status", "created_at"),
    )
