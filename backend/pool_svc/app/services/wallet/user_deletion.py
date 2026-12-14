from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.db.session import transaction
from app.services.money import lock_pool
from app.models import (
    Contribution,
    PoolTransaction,
    Wallet,
    WalletStatus,
    WalletTransaction,
    Withdrawal,
    WithdrawalStatus,
)


def anonymize_user(db: Session, user_id: int) -> None:
    """Rename the user, mark the wallet deleted, and reject queued withdrawals."""
    username = f"MicroLendUser_{user_id}"

    with transaction(db):
        lock_pool(db)

        queued = db.execute(
            select(Withdrawal)
            .where(
                Withdrawal.user_id == user_id,
                Withdrawal.status == WithdrawalStatus.QUEUED,
            )
            .order_by(Withdrawal.created_at.asc(), Withdrawal.user_id)
            .with_for_update()
        ).scalars().all()

        wallet = db.execute(
            select(Wallet)
            .where(Wallet.user_id == user_id)
            .with_for_update()
        ).scalar_one_or_none()

        for withdrawal in queued:
            withdrawal.status = WithdrawalStatus.REJECTED

        if wallet is not None:
            wallet.username = username
            wallet.status = WalletStatus.DELETED
            wallet.total_withdrawal_queued = 0

        for model in (WalletTransaction, Contribution, Withdrawal, PoolTransaction):
            db.execute(
                update(model)
                .where(model.user_id == user_id)
                .values(username=username)
            )
