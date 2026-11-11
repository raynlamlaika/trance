from app.db import transaction
from app.deps import User
from sqlalchemy.orm import Session
from app.models import Wallet, WalletTransaction, WalletTransactionType
from app.schemas import TopUpResponse, WalletBalance
from app.services import money
from app.services.money import reject_duplicate_key, require_active_wallet
from app.services.internal_req_svc import notify_users
import logging

logger = logging.getLogger(__name__)


def getWallet(db: Session, user: User) -> WalletBalance:
    wallet = db.get(Wallet, user.user_id)

    if not wallet:
        wallet = Wallet(user_id=user.user_id, username=user.username, balance_minor=0)
        db.add(wallet)
        db.commit()

    return WalletBalance.model_validate(wallet)

def topup(db: Session, amount: int, user: User, idempotency_key=None) -> TopUpResponse:
    with transaction(db):
        key = reject_duplicate_key(db, WalletTransaction, user_id=user.user_id,
                                   idem_key=idempotency_key)

        wallet = money.ensure_wallets(db, [user.user_id])[user.user_id]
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
            "user_id": str(user.user_id),
            "targetUsername": user.username,
            "type": "TOPUP",
            "message": f"Your wallet was topped up by ${amount / 100}.",
        }])
    except Exception:
        logger.exception("Failed to send topup notification")

    return result

