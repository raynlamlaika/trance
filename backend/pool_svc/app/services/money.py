from sqlalchemy.orm import Session
from sqlalchemy import select
from app.models import Wallet, Pool
from sqlalchemy.dialects.postgresql import insert as pg_insert
from fastapi import HTTPException

def lock_pool(db: Session) -> Pool:
    pool = db.execute(select(Pool)
                    .where(Pool.id == 1)
                    .with_for_update()
                    ).scalar_one_or_none()

    if pool is None:
        raise HTTPException(503, "Pool is not initialized")

    return pool


# def lock_wallets(db: Session, user_ids) -> dict:
#     sorted_ids = sorted({int(id) for id in user_ids})
#     if not sorted_ids:
#         return {}
#     rows = db.execute(select(Wallet)
#                       .where(Wallet.user_id.in_(sorted_ids))
#                       .with_for_update()
#                       ).scalars().all()
#     wallets = {wallet.user_id: wallet for wallet in rows}
#     return wallets

def ensure_wallets(db: Session, user_ids) -> dict:
    sorted_ids = sorted({int(user_id) for user_id in user_ids})
    if not sorted_ids:
        return {}
    db.execute(pg_insert(Wallet)
                .values([{"user_id": user_id} for user_id in sorted_ids])
                .on_conflict_do_nothing(index_elements=[Wallet.user_id]))
    
    rows = db.execute(select(Wallet)
                         .where(Wallet.user_id
                         .in_(sorted_ids))
                         .with_for_update()
                         ).scalars().all()
    wallets = {wallet.user_id: wallet for wallet in rows}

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
        raise HTTPException(409, "Duplicate idempotency key: this request was already processed")
    return key