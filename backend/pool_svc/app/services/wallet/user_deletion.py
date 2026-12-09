from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.db.session import transaction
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
        wallet = db.execute(
            select(Wallet)
            .where(Wallet.user_id == user_id)
            .with_for_update()
        ).scalar_one_or_none()

        queued = db.execute(
            select(Withdrawal)
            .where(
                Withdrawal.user_id == user_id,
                Withdrawal.status == WithdrawalStatus.QUEUED,
            )
            .with_for_update()
        ).scalars().all()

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
