from sqlalchemy.orm import Session
from sqlalchemy import Select, desc
from app.models import (Pool, Wallet, WalletTransaction, PoolTransaction, Contribution, Withdrawal,
                        PoolTransactionType, WithdrawalStatus, ContributionStatus, WalletTransactionType )
from app.schemas import (ContributionOut, DisbursementOut, PoolSummary, RepaymentOut, WithdrawalOut,
                         PoolTransactionOut)
from app.db import transaction
from fastapi import HTTPException
from app.services.money import lock_pool, ensure_wallets, reject_duplicate_key


def check_pool_start(db : Session):
    if db.get(Pool, 1) is None:
        db.add(Pool())
        db.commit()
    db.close()


def get_pool_summary(db : Session) -> PoolSummary:
    pool = db.get(Pool, 1)
    if pool is None:
        raise HTTPException(503, "Pool is not initialized")

    return PoolSummary.model_validate(pool)

def contribute(db : Session, user_id : int, amount : int, idempotency_key : str) -> ContributionOut:

    with transaction(db):
        key = reject_duplicate_key(db, Contribution, user_id=user_id,
                                   idem_key=idempotency_key)

        wallet = ensure_wallets(db=db, user_ids=[user_id])[user_id]

        if wallet.balance_minor < amount:
            raise HTTPException(409, "Insufficient wallet balance")

        pool = lock_pool(db)
        pool.available_cash_minor += amount
        wallet.balance_minor -= amount
        wallet.contribution_active +=amount

        c= Contribution(
            user_id=user_id,
            amount_minor=amount,
            status=ContributionStatus.ACTIVE,
            idem_key=key,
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
        key = reject_duplicate_key(db, Withdrawal, user_id=user_id,
                                   idem_key=idempotency_key)

        pool = lock_pool(db)
        
        if wallet.contribution_active - wallet.total_withdrawal_queued < amount:
            raise HTTPException(409, "Withdrawal exceeds contribution balance")

        w = Withdrawal(user_id=user_id,
                       amount_minor=amount,
                       status=WithdrawalStatus.SETTLED,
                       idem_key=key,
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
        key = reject_duplicate_key(db, WalletTransaction, user_id=user_id,
                                   idem_key=idempotency_key)

        pool = lock_pool(db)
        wallet = ensure_wallets(db, [user_id])[user_id]

        if pool.available_cash_minor < amount:
            raise HTTPException(409, "Insufficient pool cash")

        pool.available_cash_minor -= amount
        pool.active_principal_minor += amount
        wallet.balance_minor += amount

        db.add(PoolTransaction(
            type=PoolTransactionType.DISBURSEMENT,
            amount_minor=-amount,
            reference_id=loan_id,
        ))

        db.add(WalletTransaction(
            user_id=user_id,
            type=WalletTransactionType.DISBURSEMENT,
            amount_minor=amount,
            reference_id=loan_id,
            idem_key=key,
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

def repayment(db : Session, user_id: int, amount: int, principal = None, loan_id=None, idempotency_key= None) -> RepaymentOut:

    if principal is None:
        principal = amount

    if principal > amount:
        raise HTTPException(422, "Principal cannot exceed total repayment")

    with transaction(db):
        key = reject_duplicate_key(db, WalletTransaction, user_id=user_id,
                                   idem_key=idempotency_key)

        pool = lock_pool(db)
        wallet = ensure_wallets(db, [user_id])[user_id]

        if wallet.balance_minor < amount:
            raise HTTPException(409, "Insufficient wallet balance")

        if principal > pool.active_principal_minor:
            raise HTTPException(409, "Repayment exceeds active principal")

        interest = amount - principal

        pool.available_cash_minor += amount
        pool.active_principal_minor -= principal
        wallet.balance_minor -= amount

        db.add(PoolTransaction(
            type=PoolTransactionType.REPAYMENT,
            amount_minor=amount,
            reference_id=loan_id,
        ))

        db.add(WalletTransaction(
            user_id=user_id,
            type=WalletTransactionType.REPAYMENT,
            amount_minor=-amount,
            reference_id=loan_id,
            idem_key=key,
        ))

        db.flush()

        return RepaymentOut(
            user_id=user_id,
            amount_minor=amount,
            principal_minor=principal,
            interest_minor=interest,
            balance_minor=wallet.balance_minor,
            pool_available_cash_minor=pool.available_cash_minor,
            pool_active_principal_minor=pool.active_principal_minor,
            loan_id=loan_id,
        )


def get_pool_transactions(db: Session, skip: int = 0, limit: int = 50) -> list[PoolTransactionOut]:
    stmt = (
        Select(PoolTransaction)
        .order_by(desc(PoolTransaction.created_at), desc(PoolTransaction.id))
        .offset(skip)
        .limit(limit)
    )
    return db.scalars(stmt).all()


def get_all_queued_withdrawals(db: Session, skip: int = 0, limit: int = 50) -> list[WithdrawalOut]:
    stmt = (
        Select(Withdrawal)
        .where(Withdrawal.status == WithdrawalStatus.QUEUED)
        .order_by(Withdrawal.created_at.asc(), Withdrawal.user_id)
        .offset(skip)
        .limit(limit)
    )
    return db.scalars(stmt).all()


def admin_reject_withdrawal(db: Session, withdrawal_id: str) -> WithdrawalOut:
    with transaction(db):
        wd = db.execute(
            Select(Withdrawal).where(Withdrawal.id == withdrawal_id).with_for_update()
        ).scalar_one_or_none()

        if wd is None:
            raise HTTPException(404, "Withdrawal not found")
        if wd.status != WithdrawalStatus.QUEUED:
            raise HTTPException(409, f"Withdrawal is {wd.status}, cannot reject")

        wallet = db.execute(
            Select(Wallet).where(Wallet.user_id == wd.user_id).with_for_update()
        ).scalar_one_or_none()
        if wallet is None:
            raise HTTPException(404, "Wallet not found")

        wallet.total_withdrawal_queued -= wd.amount_minor
        wd.status = WithdrawalStatus.REJECTED
        db.flush()

    return WithdrawalOut.model_validate(wd)


# def admin_pass_withdrawal(db: Session, withdrawal_id: str) -> WithdrawalOut:
#     with transaction(db):
#         wd = db.execute(
#             Select(Withdrawal).where(Withdrawal.id == withdrawal_id).with_for_update()
#         ).scalar_one_or_none()

#         if wd is None:
#             raise HTTPException(404, "Withdrawal not found")
#         if wd.status != WithdrawalStatus.QUEUED:
#             raise HTTPException(409, f"Withdrawal is {wd.status}, cannot pass")

#         wallet = db.execute(
#             Select(Wallet).where(Wallet.user_id == wd.user_id).with_for_update()
#         ).scalar_one_or_none()
#         if wallet is None:
#             raise HTTPException(404, "Wallet not found")

#         wallet.total_withdrawal_queued -= wd.amount_minor
#         wd.status = WithdrawalStatus.PASSED
#         db.flush()

#     return WithdrawalOut.model_validate(wd)

