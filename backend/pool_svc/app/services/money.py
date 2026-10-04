from sqlalchemy.orm import Session
from sqlalchemy import select
from app.models import Wallet, Pool
from sqlalchemy.dialects.postgresql import insert as pg_insert

def lock_pool(db: Session) -> Pool:
    pool = db.execute(select(Pool)
                    .where(Pool.id == 1)
                    .with_for_update()
                    ).scalar_one_or_none()
    
    if pool is None:
        print("handle this later")

    return pool


def lock_wallets(db: Session, user_ids) -> dict:
    sorted_ids = sorted({int(id) for id in user_ids})
    if not sorted_ids:
        return {}
    rows = db.execute(select(Wallet)
                      .where(Wallet.user_id.in_(sorted_ids))
                      .with_for_update()
                      ).scalars().all()
    wallets = {wallet.user_id: wallet for wallet in rows}
    return wallets

def ensure_wallets(db: Session, user_ids) -> dict:
    sorted_ids = sorted({int(user_id) for user_id in user_ids})
    if not sorted:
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