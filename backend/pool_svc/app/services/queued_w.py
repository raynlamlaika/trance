from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db import transaction
from app.models import (
    PoolTransactionType,
    WalletTransactionType,
    Withdrawal,
    WithdrawalStatus,
    Wallet,
    WalletTransaction,
    PoolTransaction
)
# from app.schemas import SettlementBatchResult, WithdrawalRead
from app.services.money import (
    # PoolInvariantError,
    lock_pool,
    lock_wallets,
    ensure_wallets,
    # record_pool_transaction,
    # record_wallet_transaction,
)

MAX_PAGES = 10

def _process_queued_withdrawals(db: Session, batch_size: int = 100, action: str | None = None):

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
                return "qq"
            wallets = ensure_wallets(db=db, user_ids={wd.user_id for wd in queueds})

            if not wallets:
                return "ww"
            for wd_q in queueds:
                amount = wd_q.amount_minor
                if pool.available_cash_minor < amount:
                    return "zz"
                # if action == PoolTransactionType.REPAYMENT:
                #     pool.active_principal_minor -= amount
                pool.available_cash_minor -= amount
                wallets[wd_q.user_id].balance_minor += amount
                wallets[wd_q.user_id].contribution_active -= amount
                wallets[wd_q.user_id].total_withdrawal_queued -= amount
                wd_q.status = WithdrawalStatus.SETTLED

                db.add(WalletTransaction(user_id=wd_q.user_id,
                                         type=WalletTransactionType.WITHDRAWAL,
                                         amount_minor=amount))
                
                db.add(PoolTransaction(type=PoolTransactionType.WITHDRAWAL, amount_minor=-amount))
                                    #reference_id=wd_q.user_id))

            if len(queueds) < batch_size:
                return "yy"