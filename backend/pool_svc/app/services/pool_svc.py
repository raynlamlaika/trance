from sqlalchemy.orm import Session
from sqlalchemy import Select
from app.models import (Pool, Wallet, WalletTransaction, PoolTransaction, Contribution, Withdrawal,
                        PoolTransactionType, WithdrawalStatus, ContributionStatus, WalletTransactionType )
from app.schemas import (ContributionOut, DisbursementOut, PoolSummary, WithdrawalOut)
from fastapi import HTTPException
from app.db import transaction
from app.services.money import lock_pool, ensure_wallets


def check_pool_start(db : Session):
    if db.get(Pool, 1) is None:
        db.add(Pool())
        db.commit()
    db.close()


def get_pool_summary(db : Session) -> PoolSummary:
    pool = db.get(Pool, 1)

    return PoolSummary.model_validate(pool)

def contribute(db : Session, user_id : int, amount : int, idempotency_key : str) -> ContributionOut:

    # wallet = db.execute(
    #         Select(Wallet).where(Wallet.user_id == user_id).with_for_update()
    #     ).scalar_one_or_none()

    # wallet = ensure_wallets(db=db, user_ids=[user_id])[user_id]

    # if wallet is None or wallet.balance_minor < amount:
    #     raise HTTPException(400, "Insufficient wallet balance")

    with transaction(db):

        wallet = ensure_wallets(db=db, user_ids=[user_id])[user_id]

        if wallet.balance_minor < amount:
            raise HTTPException(400, "Insufficient wallet balance")
        # pool = db.execute(
        #     Select(Pool).where(Pool.id==1).with_for_update()
        #     ).scalar_one()
        pool = lock_pool(db)
        pool.available_cash_minor += amount
        wallet.balance_minor -= amount
        wallet.contribution_active +=amount

        c= Contribution(
            user_id=user_id,
            amount_minor=amount,
            status=ContributionStatus.ACTIVE,
            )
        db.add(c)
        db.flush()

        db.add(PoolTransaction(
            type=PoolTransactionType.CONTRIBUTION,
            amount_minor=amount,
            reference_id=c.id,
        ))

        db.add(WalletTransaction(
            user_id=user_id,
            type=WalletTransactionType.CONTRIBUTION,
            amount_minor=-amount,
            reference_id=c.id
        ))

        return ContributionOut.model_validate(c)

def request_withdrawal(db : Session, user_id : int, amount : int, idempotency_key : str) -> WithdrawalOut:

    wallet = db.execute(
            Select(Wallet).where(Wallet.user_id == user_id).with_for_update()
        ).scalar_one_or_none()

    if wallet is None :
        raise HTTPException(404, "Wallet not found")

    with transaction(db):
        # pool = db.execute(
        #     Select(Pool).where(Pool.id==1).with_for_update()
        #     ).scalar_one()
        pool = lock_pool(db)
        
        if wallet.contribution_active - wallet.total_withdrawal_queued < amount:
            raise HTTPException(400, "Withdrawal exceeds contribution balance")

        w = Withdrawal(user_id=user_id,
                       amount_minor=amount,
                       status=WithdrawalStatus.SETTLED
                       )
        if pool.available_cash_minor >= amount:
            pool.available_cash_minor -= amount
            wallet.balance_minor += amount
            wallet.contribution_active -= amount
            db.add(w)
            db.flush()

            db.add(PoolTransaction(
                type=PoolTransactionType.WITHDRAWAL,
                amount_minor=-amount,
                reference_id=w.id,
            ))

            db.add(WalletTransaction(
                user_id=user_id,
                type=WalletTransactionType.WITHDRAWAL,
                amount_minor=amount,
                reference_id=w.id
            ))
        else:
            wallet.total_withdrawal_queued += amount
            w.status = WithdrawalStatus.QUEUED
            db.add(w)
            db.flush()

        return WithdrawalOut.model_validate(w)



def disburse(db : Session, user_id: int, amount: int, loan_id=None, idempotency_key= None) -> DisbursementOut:
    
    with transaction(db):
        pool = lock_pool(db)
        wallet = ensure_wallets(db, [user_id])[user_id]

        if pool.available_cash_minor.__lt__(amount):
            raise HTTPException(409, "Insufficient pool cash")

        pool.available_cash_minor -= amount
        pool.active_principal_minor += amount
        wallet.balance_minor += amount

        db.add(PoolTransaction(
            type=PoolTransactionType.WITHDRAWAL,
            amount_minor=-amount,
            reference_id=loan_id,
        ))

        db.add(WalletTransaction(
            user_id=user_id,
            type=WalletTransactionType.WITHDRAWAL,
            amount_minor=amount,
            reference_id=loan_id
        ))

        db.flush()

        return DisbursementOut(
            user_id=user_id,
            amount_minor=amount,
            balance_minor=wallet.balance_minor,
            pool_available_cash_minor=pool.available_cash_minor,
            pool_active_principal_minor=pool.active_principal_minor,
            loan_id=loan_id,
        )

def repayment(db : Session, user_id: int, amount: int, loan_id=None, idempotency_key= None):
    return "Done."