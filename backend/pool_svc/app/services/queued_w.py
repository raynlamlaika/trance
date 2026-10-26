from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import transaction
from app.models import (
    PoolTransactionType,
    WalletTransactionType,
    Withdrawal,
    WithdrawalStatus,
    WalletTransaction,
    PoolTransaction
)

from app.schemas import SettlementResult, SettlementStatus
from app.services.money import lock_pool, ensure_wallets


MAX_PAGES = 10

def _process_queued_withdrawals(db: Session, batch_size: int = 100, action: str | None = None) -> SettlementResult:

    settled_count = 0
    batches = 0

    with transaction(db):
        pool = lock_pool(db)

        for _ in range(MAX_PAGES):
            queueds = db.execute(select(Withdrawal)
                             .where(Withdrawal.status==WithdrawalStatus.QUEUED)
                             .order_by(Withdrawal.created_at.asc(), Withdrawal.user_id)
                             .limit(batch_size)
                             .with_for_update()
                             ).scalars().all()
            if not queueds:
                status = SettlementStatus.DRAINED
                break

            wallets = ensure_wallets(db=db, user_ids={wd.user_id for wd in queueds})

            if not wallets:
                status = SettlementStatus.NO_WALLETS
                break

            insufficient_cash = False
            for wd_q in queueds:
                amount = wd_q.amount_minor
                if pool.available_cash_minor < amount:
                    insufficient_cash = True
                    break

                pool.available_cash_minor -= amount
                wallets[wd_q.user_id].balance_minor += amount
                wallets[wd_q.user_id].contribution_active -= amount
                wallets[wd_q.user_id].total_withdrawal_queued -= amount
                wd_q.status = WithdrawalStatus.SETTLED
                settled_count += 1

                db.add(WalletTransaction(user_id=wd_q.user_id,
                                         type=WalletTransactionType.WITHDRAWAL,
                                         amount_minor=amount,
                                         reference_id=wd_q.id))

                db.add(PoolTransaction(type=PoolTransactionType.WITHDRAWAL,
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

    return SettlementResult(status=status, settled_count=settled_count, batches=batches)