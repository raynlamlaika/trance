from fastapi import HTTPException
from app.db.session import transaction
from app.deps import User
from sqlalchemy.orm import Session
from sqlalchemy import func, select, and_
from datetime import datetime, timedelta
from app.models.wallet import Wallet, WalletTransaction
from app.models import WalletTransactionType
from app.schemas.wallet import TopUpResponse, WalletBalance
from app.services.money import reject_duplicate_key, require_active_wallet, ensure_wallets
from app.services.notifications.client import notify_users
import logging

logger = logging.getLogger(__name__)


def getWallet(db: Session, user: User) -> WalletBalance:
    wallet = db.get(Wallet, user.user_id)

    if not wallet:
        wallet = Wallet(user_id=user.user_id, username=user.username, balance_minor=0)
        db.add(wallet)
        db.commit()
        logger.info("Created wallet for user=%s", user.user_id)

    return WalletBalance.model_validate(wallet)


def topup(db: Session, amount: int, user: User, idempotency_key=None) -> TopUpResponse:
    with transaction(db):
        key = reject_duplicate_key(db, WalletTransaction, user_id=user.user_id,
                                   idem_key=idempotency_key)

        wallet = ensure_wallets(db, [user.user_id])[user.user_id]
        require_active_wallet(wallet)
        wallet.balance_minor += amount
        tx = WalletTransaction(user_id=user.user_id,
                               username=user.username,
                               type=WalletTransactionType.TOPUP,
                               amount_minor=amount,
                               idem_key=key)
        db.add(tx)

        db.flush()
        result = TopUpResponse(
            user_id=user.user_id,
            balance_minor=wallet.balance_minor,
            transaction_id=tx.id,
        )

    try:
        notify_users([{
            "targetedUserId": str(user.user_id),
            "type": "TOPUP",
            "title": "Wallet Top-Up",
            "body": f"Your wallet was topped up by ${amount / 100}.",
            "link": "/wallet",
        }])
    except Exception:
        logger.exception("Failed to send topup notification")

    logger.info(
        "Top-up: user=%s amount_minor=%s balance_minor=%s transaction_id=%s",
        user.user_id, amount, wallet.balance_minor, tx.id,
    )
    return result


# def svc_get_wallet_transaction_count(db: Session, user_id: int):
#     """Return transaction counts per day for the last 7 days for a given user."""
#     week_start = datetime.utcnow() - timedelta(days=6)
#     week_start = week_start.replace(hour=0, minute=0, second=0, microsecond=0)

#     stmt = (
#         select(
#             func.date(WalletTransaction.created_at).label("day"),
#             func.count(WalletTransaction.id).label("count"),
#         )
#         .where(
#             and_(
#                 WalletTransaction.user_id == user_id,
#                 WalletTransaction.created_at >= week_start,
#             )
#         )
#         .group_by(func.date(WalletTransaction.created_at))
#         .order_by(func.date(WalletTransaction.created_at))
#     )

#     rows = db.execute(stmt).all()

#     # Build a dict for all 7 days
#     day_counts = {}
#     for i in range(7):
#         d = week_start + timedelta(days=i)
#         day_key = d.strftime("%Y-%m-%d")
#         day_counts[day_key] = 0

#     for row in rows:
#         day_key = row.day.strftime("%Y-%m-%d") if hasattr(row.day, "strftime") else str(row.day)
#         day_counts[day_key] = row.count

#     result = []
#     for i in range(7):
#         d = week_start + timedelta(days=i)
#         day_key = d.strftime("%Y-%m-%d")
#         result.append({
#             "day": d.strftime("%a"),
#             "date_key": day_key,
#             "count": day_counts[day_key],
#         })

#     return result


def svc_get_wallet_transaction_count(db: Session, user_id: int):
    """Return transaction counts per day for the last 7 days for a given user."""
    week_start = (datetime.utcnow() - timedelta(days=6)).replace(
        hour=0, minute=0, second=0, microsecond=0
    )
    week_end = week_start + timedelta(days=7)

    day_col = func.date(WalletTransaction.created_at)
    stmt = (
        select(day_col, func.count(WalletTransaction.id))
        .where(
            WalletTransaction.user_id == user_id,
            WalletTransaction.created_at >= week_start,
            WalletTransaction.created_at < week_end,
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

def get_member_balance(db: Session, user_id: int):
    wallet = ensure_wallets(db, [user_id])[user_id]
    return wallet