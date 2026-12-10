from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, JSON, Index, Numeric

from app.models.base import base


class CircleStatus:
    ACTIVE = "active"
    PAUSED = "paused"
    SUSPENDED = "suspended"
    COMPLETED = "completed"


class Circle(base):
    __tablename__ = "circles"

    id = Column(Integer, primary_key=True)
    circle_name = Column(String(255), nullable=True)
    # Ordered roster used by the turn rotation. Membership lookups for the
    # user-facing API go through the ``circle_members`` index instead.
    member_ids = Column(JSON, nullable=False)
    member_usernames = Column(JSON, nullable=False)
    # The existing scheduler and Pool transfer API both use major units.
    amount_minor = Column(Numeric(12, 2), nullable=False)
    cycle_time_days = Column(Integer, nullable=False)
    rounds = Column(Integer, nullable=False, default=1)
    creator_id = Column(Integer, nullable=True)
    creator_name = Column(String(255), nullable=True)
    # 0-based turn within the current round; resets to 0 when a round completes.
    current_turn = Column(Integer, nullable=False, default=0)
    # 1-based round number; completion happens when it reaches `rounds`.
    current_round = Column(Integer, nullable=False, default=1)
    status = Column(String, nullable=False, default=CircleStatus.ACTIVE)
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    last_turn_at = Column(DateTime, nullable=False)
    paused_at = Column(DateTime, nullable=True)
    resumed_at = Column(DateTime, nullable=True)
    pause_reason = Column(String, nullable=True)
    suspended_at = Column(DateTime, nullable=True)
    suspended_reason = Column(String, nullable=True)

    __table_args__ = (
        Index("ix_circles_status_created", "status", "created_at"),
    )
