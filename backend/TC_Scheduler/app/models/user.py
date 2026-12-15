from sqlalchemy import Column, ForeignKey, Index, Integer, String, UniqueConstraint

from app.models.base import base


class UserStatus:
    ACTIVE = "active"
    DELETED = "deleted"


class User(base):

    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True)
    user_name = Column(String, nullable=False)
    status = Column(String, nullable=False, default=UserStatus.ACTIVE)


class CircleMember(base):

    __tablename__ = "circle_members"

    id = Column(Integer, primary_key=True)
    circle_id = Column(Integer, ForeignKey("circles.id"), nullable=False)
    user_id = Column(Integer, nullable=False)

    __table_args__ = (
        UniqueConstraint("circle_id", "user_id", name="uq_circle_members_circle_user"),
        Index("ix_circle_members_user", "user_id"),
    )
