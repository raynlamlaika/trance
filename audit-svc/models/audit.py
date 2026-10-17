from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from app.database import Base

class AuditEventModel(Base):
    __tablename__ = "audit_events"

    sequence = Column(Integer, primary_key=True, index=True, autoincrement=True)
    event_type = Column(String(100), nullable=False)
    resource_id = Column(String(36), nullable=False, index=True)
    canonical_payload = Column(Text, nullable=False)
    event_hash = Column(String(64), nullable=False, unique=True)
    previous_hash = Column(String(64), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

class AnchorBatchModel(Base):
    __tablename__ = "anchor_batches"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    from_sequence = Column(Integer, nullable=False)
    to_sequence = Column(Integer, nullable=False)
    merkle_root = Column(String(64), nullable=False)
    tx_hash = Column(String(66), nullable=True)
    status = Column(String(20), nullable=False, default="PENDING")
    anchored_at = Column(DateTime(timezone=True), nullable=True)

class ProofModel(Base):
    __tablename__ = "proofs"

    event_id = Column(String(36), primary_key=True, index=True)
    batch_id = Column(Integer, nullable=False)
    merkle_path_json = Column(Text, nullable=False)
