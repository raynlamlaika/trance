from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.dialects.sqlite import insert as sqlite_insert
from app.models import Wallet, Pool, WalletStatus
from fastapi import HTTPException
import logging

logger = logging.getLogger(__name__)


def _insert_wallets_ignore_conflicts(db: Session, user_ids: list[int], usernames: dict) -> None:
    now = datetime.utcnow()
    values = [
        {
            "user_id": user_id,
            "username": usernames.get(user_id),
            "balance_minor": 0,
            "contribution_active": 0,
            "total_withdrawal_queued": 0,
            "status": WalletStatus.ACTIVE.value,
            "member_since": None,
            "updated_at": now,
        }
        for user_id in user_ids
    ]

    dialect = db.get_bind().dialect.name
    if dialect == "postgresql":
        stmt = pg_insert(Wallet)
    elif dialect == "sqlite":
        stmt = sqlite_insert(Wallet)
    else:
        for row in values:
            db.add(Wallet(**row))
        db.flush()
        return

    db.execute(
        stmt.values(values).on_conflict_do_nothing(index_elements=["user_id"])
    )

def lock_pool(db: Session) -> Pool:
    pool = db.execute(select(Pool)
                    .where(Pool.id == 1)
                    .with_for_update()
                    ).scalar_one_or_none()

    if pool is None:
        raise HTTPException(503, "Pool is not initialized")

    return pool

def ensure_wallets(db: Session, user_ids, usernames: dict | None = None) -> dict:
    usernames = usernames or {}
    sorted_ids = sorted({int(user_id) for user_id in user_ids})
    if not sorted_ids:
        return {}

    existing = set(
        db.execute(
            select(Wallet.user_id).where(Wallet.user_id.in_(sorted_ids))
        ).scalars().all()
    )
    missing_ids = [user_id for user_id in sorted_ids if user_id not in existing]
    if missing_ids:
        _insert_wallets_ignore_conflicts(db, missing_ids, usernames)
    db.flush()

    rows = db.execute(select(Wallet)
                         .where(Wallet.user_id
                         .in_(sorted_ids))
                         .order_by(Wallet.user_id.asc())
                         .with_for_update()
                         ).scalars().all()
    wallets = {wallet.user_id: wallet for wallet in rows}

    for wallet in wallets.values():
        username = usernames.get(wallet.user_id)
        if username and wallet.username != username:
            wallet.username = username

    return wallets


def reject_duplicate_key(db: Session, model, user_id: int, idem_key) -> str | None:

    key = (idem_key or "").strip() or None
    if not key:
        return None

    seen = db.execute(select(model.id)
                      .where(model.user_id == int(user_id),
                             model.idem_key == key)
                      ).scalar_one_or_none()
    if seen is not None:
        logger.warning("Duplicate idempotency key: user=%s key=%s", user_id, key)
        raise HTTPException(409, "Duplicate idempotency key: this request was already processed")
    return key


def require_active_wallet(wallet: Wallet) -> None:
    label = wallet.username or f"user_{wallet.user_id}"

    if wallet.status == WalletStatus.DELETED:
        logger.warning("Rejected operation on deleted wallet: user=%s", wallet.user_id)
        raise HTTPException(409, f"{label}: Wallet is deleted")

    if wallet.status != WalletStatus.ACTIVE:
        logger.warning("Rejected operation on frozen wallet: user=%s", wallet.user_id)
        raise HTTPException(409, f"{label}: Wallet is frozen")