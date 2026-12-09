from sqlalchemy.orm import Session
from sqlalchemy import Select, func, select
from datetime import datetime, timedelta
from app.models.pool import Pool, PoolTransaction
from app.models.wallet import Wallet, WalletTransaction
from app.models.contribution import Contribution
from app.models.withdrawal import Withdrawal
from app.models import PoolTransactionType, WithdrawalStatus, ContributionStatus, WalletTransactionType
from app.schemas.pool import ContributionOut, PoolSummary, WithdrawalOut
from app.schemas.transactions import DisbursementOut, RepaymentOut
from app.db.session import transaction
from app.services.money import (
    lock_pool,
    ensure_wallets,
    reject_duplicate_key,
    require_active_wallet,
    resolve_usernames,
)
from app.services.notifications.client import notify_users, send_add_contribution_role

from fastapi import HTTPException
import logging

logger = logging.getLogger(__name__)


def check_pool_start(db: Session):

    if db.get(Pool, 1) is None:
        db.add(Pool())
        db.commit()
        logger.info("Initialized pool row (id=1)")
    db.close()


def get_pool_summary(db: Session) -> PoolSummary:
    pool = db.get(Pool, 1)
    if pool is None:
        raise HTTPException(503, "Pool is not initialized")

    return PoolSummary.model_validate(pool)


def contribute(db: Session, user_id: int, amount: int, idempotency_key: str, username: str = "") -> ContributionOut:

    new_contribution = False
    usernames = resolve_usernames(db, [user_id], {user_id: username})
    try:
        with transaction(db):
            key = reject_duplicate_key(db, Contribution, user_id=user_id,
                                       idem_key=idempotency_key)

            wallet = ensure_wallets(
                db=db, user_ids=[user_id], usernames=usernames
            )[user_id]
            require_active_wallet(wallet)

            if wallet.contribution_active == 0:
                new_contribution = True
                if not wallet.member_since:
                    wallet.member_since =  datetime.utcnow()

            if wallet.balance_minor < amount:
                raise HTTPException(409, "Insufficient wallet balance")

            pool = lock_pool(db)
            pool.available_cash_minor += amount
            wallet.balance_minor -= amount
            wallet.contribution_active += amount

            c = Contribution(
                user_id=user_id,
                username=wallet.username,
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
                user_id=user_id,
                username=wallet.username,
            ))

            db.add(WalletTransaction(
                user_id=user_id,
                username=wallet.username,
                type=WalletTransactionType.CONTRIBUTION,
                amount_minor=-amount,
                reference_id=c.id
            ))

            result = ContributionOut.model_validate(c)

            if new_contribution:
                send_add_contribution_role(user_id)
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Contribution role update failed for user=%s", user_id)
        raise HTTPException(500, "Contribution failed, try later") from exc

    try:
        notify_users([{
            "targetedUserId": str(user_id),
            "type": "CONTRIBUTION",
            "title": "Pool Contribution",
            "body": f"You contributed ${amount / 100} to the pool.",
            "link": "/pool",
        }])
    except Exception:
        logger.exception("Failed to send contribution notification")

    logger.info(
        "Contribution: user=%s amount_minor=%s contribution_id=%s pool_available_minor=%s",
        user_id, amount, c.id, pool.available_cash_minor,
    )
    return result


def request_withdrawal(db: Session, user_id: int, amount: int, idempotency_key: str, username: str = "") -> WithdrawalOut:

    wallet = db.execute(
        Select(Wallet).where(Wallet.user_id == user_id).with_for_update()
    ).scalar_one_or_none()

    if wallet is None:
        raise HTTPException(404, "Wallet not found")

    usernames = resolve_usernames(db, [user_id], {user_id: username})

    with transaction(db):
        key = reject_duplicate_key(db, Withdrawal, user_id=user_id,
                                   idem_key=idempotency_key)

        if not wallet.username:
            wallet.username = usernames[user_id]
        require_active_wallet(wallet)

        pool = lock_pool(db)

        if wallet.contribution_active - wallet.total_withdrawal_queued < amount:
            raise HTTPException(409, "Withdrawal exceeds contribution balance")

        w = Withdrawal(user_id=user_id,
                       username=wallet.username,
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
                user_id=user_id,
                username=wallet.username,
            ))

            db.add(WalletTransaction(
                user_id=user_id,
                username=wallet.username,
                type=WalletTransactionType.WITHDRAWAL,
                amount_minor=amount,
                reference_id=w.id
            ))
        else:
            wallet.total_withdrawal_queued += amount
            w.status = WithdrawalStatus.QUEUED
            db.add(w)
            db.flush()

        result = WithdrawalOut.model_validate(w)

    tx_type = "WITHDRAWAL"
    if result.status == WithdrawalStatus.QUEUED:
        tx_type = "WITHDRAWAL_QUEUED"

    try:
        notify_users([{
            "targetedUserId": str(user_id),
            "type": tx_type,
            "title": "Withdrawal Update",
            "body": f"Your withdrawal of ${amount / 100} has been {result.status.lower()}.",
            "link": "/wallet",
        }])
    except Exception:
        logger.exception("Failed to send withdrawal notification")

    logger.info(
        "Withdrawal request: user=%s amount_minor=%s withdrawal_id=%s status=%s",
        user_id, amount, w.id, result.status,
    )
    return result


def disburse(db: Session, user_id: int,
              amount: int, loan_id=None,
              idempotency_key=None) -> DisbursementOut:

    usernames = resolve_usernames(db, [user_id])

    with transaction(db):
        key = reject_duplicate_key(db, WalletTransaction, user_id=user_id,
                                   idem_key=idempotency_key)

        pool = lock_pool(db)
        wallet = ensure_wallets(db, [user_id], usernames)[user_id]
        require_active_wallet(wallet)

        if pool.available_cash_minor < amount:
            raise HTTPException(409, "Insufficient pool cash")

        pool.available_cash_minor -= amount
        pool.active_principal_minor += amount
        wallet.balance_minor += amount

        db.add(PoolTransaction(
            type=PoolTransactionType.DISBURSEMENT,
            amount_minor=-amount,
            reference_id=str(loan_id) if loan_id else None,
            user_id=user_id,
            username=wallet.username,
        ))

        db.add(WalletTransaction(
            user_id=user_id,
            username=wallet.username,
            type=WalletTransactionType.DISBURSEMENT,
            amount_minor=amount,
            reference_id=str(loan_id) if loan_id else None,
            idem_key=key,
        ))

        db.flush()

        logger.info(
            "Disbursement: user=%s amount_minor=%s loan_id=%s pool_available_minor=%s",
            user_id, amount, loan_id, pool.available_cash_minor,
        )
        return DisbursementOut(
            user_id=user_id,
            amount_minor=amount,
            balance_minor=wallet.balance_minor,
            pool_available_cash_minor=pool.available_cash_minor,
            pool_active_principal_minor=pool.active_principal_minor,
            loan_id=loan_id,
        )


def repayment(db: Session, user_id: int,
               amount: int, principal=None,
               loan_id=None,
               idempotency_key=None) -> RepaymentOut:

    if principal is None:
        principal = amount

    if principal > amount:
        raise HTTPException(422, "Principal cannot exceed total repayment")

    usernames = resolve_usernames(db, [user_id])

    with transaction(db):
        key = reject_duplicate_key(db, WalletTransaction, user_id=user_id,
                                   idem_key=idempotency_key)

        pool = lock_pool(db)
        wallet = ensure_wallets(db, [user_id], usernames)[user_id]
        require_active_wallet(wallet)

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
            reference_id=str(loan_id) if loan_id else None,
            user_id=user_id,
            username=wallet.username,
        ))

        db.add(WalletTransaction(
            user_id=user_id,
            username=wallet.username,
            type=WalletTransactionType.REPAYMENT,
            amount_minor=-amount,
            reference_id=str(loan_id) if loan_id else None,
            idem_key=key,
        ))

        db.flush()

        logger.info(
            "Repayment: user=%s amount_minor=%s principal_minor=%s interest_minor=%s loan_id=%s",
            user_id, amount, principal, interest, loan_id,
        )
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


def transfer(db: Session, from_user_id: list[int], to_user_id: int, amount_minor: int,
             idempotency_key=None, source : str = None,
             usernames: dict | None = None) -> list[dict]:
    """Transfer amount_minor from each user in from_user_id to to_user_id."""
    if not from_user_id:
        raise HTTPException(422, "from_user_id cannot be empty")

    if len(set(from_user_id)) != len(from_user_id):
        raise HTTPException(422, "from_user_id contains duplicate users")

    if to_user_id in from_user_id:
        raise HTTPException(409, "Cannot transfer to self")

    resolved_usernames = resolve_usernames(
        db, [to_user_id, *from_user_id], usernames or {}
    )

    with transaction(db):
        wallets = ensure_wallets(
            db, [to_user_id, *from_user_id], resolved_usernames
        )
        to_wallet = wallets[to_user_id]
        require_active_wallet(to_wallet)

        keys = {
            user_id: reject_duplicate_key(
                db, WalletTransaction, user_id=user_id, idem_key=idempotency_key)
            for user_id in from_user_id
        }

        results = []
        for user_id in from_user_id:
            from_wallet = wallets[user_id]
            require_active_wallet(from_wallet)

            if from_wallet.balance_minor < amount_minor:
                raise HTTPException(409, f"{from_wallet.username}: Insufficient wallet balance")

            from_wallet.balance_minor -= amount_minor
            to_wallet.balance_minor += amount_minor

            db.add(WalletTransaction(
                user_id=user_id,
                username=from_wallet.username,
                type=WalletTransactionType.TRANSFER_OUT,
                amount_minor=-amount_minor,
                reference_id=None,
                idem_key=keys[user_id],
            ))
            db.add(WalletTransaction(
                user_id=to_user_id,
                username=to_wallet.username,
                type=WalletTransactionType.TRANSFER_IN,
                amount_minor=amount_minor,
                reference_id=None,
            ))

            results.append({
                "from_user_id": user_id,
                "to_user_id": to_user_id,
                "amount_minor": amount_minor,
            })

        db.flush()

        logger.info(
            "Transfer: from_user_id=%s to_user_id=%s amount_minor=%s",
            from_user_id, to_user_id, amount_minor,
        )
        if source == "client" :
            notify_users([{
                "targetedUserId": str(to_user_id),
                "type": "TRANSFER_IN",
                "title": "Wallet Transfer Received",
                "body": f"You received a transfer of ${amount_minor / 100} from ${from_wallet.username}.",
                "link": "/wallet",
            }])
            notify_users([{
                "targetedUserId": str(user_id),
                "type": "TRANSFER_OUT",
                "title": "Wallet Transfer Sent",
                "body": f"You sent a transfer of ${amount_minor / 100} to ${to_wallet.username}.",
                "link": "/wallet",
            }])
        return results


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

    try:
        notify_users([{
            "targetedUserId": str(wd.user_id),
            "type": "WITHDRAWAL_REJECTED",
            "title": "Withdrawal Rejected",
            "body": f"Your withdrawal of ${wd.amount_minor / 100} has been rejected.",
            "link": "/wallet",
        }])
    except Exception:
        logger.exception("Failed to send withdrawal rejection notification")

    logger.info(
        "Withdrawal rejected: withdrawal_id=%s user=%s amount_minor=%s",
        withdrawal_id, wd.user_id, wd.amount_minor,
    )
    return WithdrawalOut.model_validate(wd)


def svc_get_pool_transaction_count(db: Session):
    """Return transaction counts per day for the last 7 days for pool transactions."""
    week_start = (datetime.utcnow() - timedelta(days=6)).replace(
        hour=0, minute=0, second=0, microsecond=0
    )
    week_end = week_start + timedelta(days=7)

    day_col = func.date(PoolTransaction.created_at)
    stmt = (
        select(day_col, func.count(PoolTransaction.id))
        .where(
            PoolTransaction.created_at >= week_start,
            PoolTransaction.created_at < week_end,
        )
        .group_by(day_col)
    )

    counts = {str(day): n for day, n in db.execute(stmt).all()}

    result = []
    for i in range(7):
        d = week_start + timedelta(days=i)
        date_key = d.strftime("%Y-%m-%d")
        result.append({
            "day": d.strftime("%a"),
            "date_key": date_key,
            "count": counts.get(date_key, 0),
        })
    return result