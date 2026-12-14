from sqlalchemy.orm import Session
from sqlalchemy import select
from app.models import Wallet, Pool, WalletStatus
from fastapi import HTTPException
import logging

logger = logging.getLogger(__name__)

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
    for user_id in sorted_ids:
        if user_id not in existing:
            db.add(Wallet(user_id=user_id, username=usernames.get(user_id)))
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