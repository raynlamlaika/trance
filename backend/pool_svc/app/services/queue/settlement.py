import logging
import threading
import time

from fastapi import BackgroundTasks
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import session, transaction
from app.models import (
    PoolTransactionType,
    WalletTransactionType,
    Withdrawal,
    WithdrawalStatus,
    WalletTransaction,
    PoolTransaction,
    WalletStatus,
)

from app.schemas.transactions import SettlementResult, SettlementStatus
from app.services.money import lock_pool, ensure_wallets, resolve_usernames
from app.services.notifications.client import notify_users


logger = logging.getLogger(__name__)


MAX_PAGES = 10


SETTLEMENT_MIN_INTERVAL_SECONDS = 10 * 60

_last_settlement_ts: float | None = None
_settlement_lock = threading.Lock()


def _process_queued_withdrawals(db: Session, batch_size: int = 100) -> SettlementResult:

    settled_count = 0
    batches = 0
    pending_notifications: list[dict] = []

    with transaction(db):
        pool = lock_pool(db)

        for _ in range(MAX_PAGES):
            queueds = db.execute(select(Withdrawal)
                             .where(Withdrawal.status == WithdrawalStatus.QUEUED)
                             .order_by(Withdrawal.created_at.asc(), Withdrawal.user_id)
                             .limit(batch_size)
                             .with_for_update()
                             ).scalars().all()
            if not queueds:
                status = SettlementStatus.DRAINED
                break

            user_ids = {wd.user_id for wd in queueds}
            preferred = {
                wd.user_id: wd.username
                for wd in queueds
                if wd.username
            }
            usernames = resolve_usernames(db, user_ids, preferred)
            wallets = ensure_wallets(
                db=db, user_ids=user_ids, usernames=usernames
            )

            if not wallets:
                status = SettlementStatus.NO_WALLETS
                break

            insufficient_cash = False
            for wd_q in queueds:
                amount = wd_q.amount_minor
                wallet = wallets.get(wd_q.user_id)
                if wallet is None or wallet.status != WalletStatus.ACTIVE:
                    continue

                if pool.available_cash_minor < amount:
                    insufficient_cash = True
                    break

                pool.available_cash_minor -= amount
                wallets[wd_q.user_id].balance_minor += amount
                wallets[wd_q.user_id].contribution_active -= amount
                wallets[wd_q.user_id].total_withdrawal_queued -= amount
                wd_q.status = WithdrawalStatus.SETTLED
                settled_count += 1

                username = wallets[wd_q.user_id].username
                pending_notifications.append({
                    "user_id": wd_q.user_id,
                    "username": username,
                    "amount": amount,
                })

                db.add(WalletTransaction(user_id=wd_q.user_id,
                                         username=username,
                                         type=WalletTransactionType.WITHDRAWAL,
                                         amount_minor=amount,
                                         reference_id=wd_q.id))

                db.add(PoolTransaction(type=PoolTransactionType.WITHDRAWAL,
                                       user_id=wd_q.user_id,
                                       username=username,
                                       amount_minor=-amount,
                                       reference_id=wd_q.id))

            if insufficient_cash:
                status = SettlementStatus.INSUFFICIENT_CASH
                break

            batches += 1

            if len(queueds) < batch_size:
                status = SettlementStatus.DRAINED
                break
        else:
            status = SettlementStatus.MAX_PAGES_REACHED

    for event in pending_notifications:
        try:
            notify_users([{
                "targetedUserId": str(event["user_id"]),
                "type": "WITHDRAWAL_SETTLED",
                "title": "Withdrawal Settled",
                "body": f"Your queued withdrawal of ${event['amount'] / 100} has been settled.",
                "link": "/wallet",
            }])
        except Exception:
            logger.exception("Failed to send withdrawal settlement notification")

    return SettlementResult(status=status, settled_count=settled_count, batches=batches)


def _mark_settlement_ran() -> None:
    global _last_settlement_ts
    with _settlement_lock:
        _last_settlement_ts = time.monotonic()


def try_settlement() -> bool:

    global _last_settlement_ts
    now = time.monotonic()
    with _settlement_lock:
        if _last_settlement_ts is not None and now - _last_settlement_ts < SETTLEMENT_MIN_INTERVAL_SECONDS:
            return False
        _last_settlement_ts = now

    db = session()
    try:
        result = _process_queued_withdrawals(db=db)
        logger.info("Queued-withdrawal settlement: %s (settled=%d, batches=%d)",
                    result.status, result.settled_count, result.batches)
        return True
    except Exception:
        logger.exception("Queued-withdrawal settlement failed")
        return True
    finally:
        db.close()


def schedule_settlement(bg: BackgroundTasks) -> None:
    bg.add_task(try_settlement)
