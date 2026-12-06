from datetime import datetime, timedelta, timezone

from fastapi import HTTPException
from sqlalchemy import select

from app.db.session import session
from app.models.pool import Pool, PoolTransaction


def read_pool_analytics():
    observed_at = datetime.now(timezone.utc)
    window_start = observed_at.replace(second=0, microsecond=0) - timedelta(minutes=59)
    # Pool and ledger changes commit together. Read both in one statement so
    # a commit between reads cannot skew the opening balance.
    statement = (
        select(
            Pool.available_cash_minor,
            PoolTransaction.created_at,
            PoolTransaction.type,
            PoolTransaction.amount_minor,
        )
        .select_from(Pool)
        .outerjoin(PoolTransaction, PoolTransaction.created_at >= window_start.replace(tzinfo=None))
        .where(Pool.id == 1)
        .order_by(PoolTransaction.created_at, PoolTransaction.id)
    )
    with session() as db:
        rows = db.execute(statement).all()

    if not rows:
        raise HTTPException(503, "Pool is not initialized")

    available_cash_minor = rows[0].available_cash_minor
    transactions = [
        {
            "at": created_at.replace(tzinfo=timezone.utc).isoformat(),
            "type": activity_type,
            "amount_minor": amount_minor,
        }
        for _, created_at, activity_type, amount_minor in rows
        if created_at is not None
    ]
    return {
        "observed_at": datetime.now(timezone.utc).isoformat(),
        "window_start": window_start.isoformat(),
        "currency": "MLC",
        "available_cash_minor": available_cash_minor,
        "opening_cash_minor": available_cash_minor - sum(tx["amount_minor"] for tx in transactions),
        "transactions": transactions,
    }
