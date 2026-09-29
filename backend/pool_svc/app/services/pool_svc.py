from sqlalchemy.orm import Session
from sqlalchemy import Select
from app.models import Pool, Wallet, WalletTransaction, PoolTransaction, Contribution
from app.schemas import PoolSummary
from fastapi import HTTPException
from app.db import transaction


def check_pool_start(db : Session):
    print("--------------- check -----------------")
    if db.get(Pool, 1) is None:
        db.add(Pool())
        db.commit()
    db.close()


def get_pool_summary(db : Session):
    pool = db.get(Pool, 1)

    return PoolSummary(
        available_cash_minor = pool.available_cash_minor,
        active_principal_minor = pool.active_principal_minor,
    )

def contribute(db : Session, user_id : int, amount : int, idempotency_key : str):

    wallet = db.execute(
            Select(Wallet).where(Wallet.user_id == user_id).with_for_update()
        ).scalar_one_or_none()

    if wallet is None or wallet.balance_minor < amount:
        raise HTTPException(400, "Insufficient wallet balance")

    with transaction(db):
        pool = db.execute(
            Select(Pool).where(Pool.id==1).with_for_update()
            ).scalar_one()
        pool.available_cash_minor += amount
        wallet.balance_minor -= amount

        contribution = Contribution(
            user_id=user_id,
            amount_minor=amount,
            status="ACTIVE",
            )
        db.add(contribution)
        db.flush()

        db.add(PoolTransaction(
            type="CONTRIBUTION",
            amount_minor=amount,
            reference_id=contribution.id,
        ))

        db.add(WalletTransaction(
            user_id=user_id,
            type="CONTRIBUTION",
            amount_minor=-amount,
            reference_id=contribution.id
        ))
    
    return "Done."

    