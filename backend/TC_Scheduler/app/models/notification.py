from sqlalchemy import Column, Integer, String, JSON, DateTime
from sqlalchemy.sql import func

from sqlalchemy.orm import declarative_base
Base = declarative_base()


class Notification(Base):
    __tablename__ = "notification"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(String, nullable=True, index=True)
    payload = Column(JSON, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())