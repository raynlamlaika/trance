import csv
import io
from datetime import datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import PoolTransaction, WalletTransaction

RANGES = (7, 30, 90)


def range_start(days: int) -> datetime:
    return datetime.utcnow() - timedelta(days=days)


def _safe_cell(value) -> str:
    text = "" if value is None else str(value)
    if text.startswith(("=", "+", "-", "@", "\t", "\r")):
        return f"'{text}"
    return text


def _amount(amount_minor: int) -> str:
    return f"{amount_minor / 100:.2f}"


def _build_csv(header: list, rows: list) -> str:
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(header)
    for row in rows:
        writer.writerow([_safe_cell(value) for value in row])
    return buffer.getvalue()


def wallet_transactions_csv(
    db: Session, user_id: int, days: int, tx_type=None
) -> str:
    stmt = (
        select(WalletTransaction)
        .where(
            WalletTransaction.user_id == user_id,
            WalletTransaction.created_at >= range_start(days),
        )
        .order_by(WalletTransaction.created_at.desc(), WalletTransaction.id.desc())
    )
    if tx_type is not None:
        stmt = stmt.where(WalletTransaction.type == tx_type)
    transactions = db.scalars(stmt).all()

    rows = [
        [
            tx.id,
            tx.created_at.isoformat() if tx.created_at else "",
            tx.type,
            _amount(tx.amount_minor),
            "MLC",
        ]
        for tx in transactions
    ]
    return _build_csv(
        ["id", "created_at", "type", "amount", "currency"], rows
    )


def pool_transactions_csv(db: Session, days: int, tx_type=None) -> str:
    stmt = (
        select(PoolTransaction)
        .where(PoolTransaction.created_at >= range_start(days))
        .order_by(PoolTransaction.created_at.desc(), PoolTransaction.id.desc())
    )
    if tx_type is not None:
        stmt = stmt.where(PoolTransaction.type == tx_type)
    transactions = db.scalars(stmt).all()

    rows = [
        [
            tx.id,
            tx.created_at.isoformat() if tx.created_at else "",
            tx.username,
            tx.type,
            _amount(tx.amount_minor),
            "MLC",
        ]
        for tx in transactions
    ]
    return _build_csv(
        ["id", "created_at", "username", "type", "amount", "currency"],
        rows,
    )
