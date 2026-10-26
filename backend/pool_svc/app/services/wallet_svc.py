from app.db import transaction
from app.deps import User
from sqlalchemy.orm import Session
from sqlalchemy import Select
from app.models import Wallet, WalletTransaction, WalletTransactionType
from app.schemas import TopUpResponse, WalletBalance
from app.services import money
from app.services.money import reject_duplicate_key




def getWallet(db: Session, user: User) -> WalletBalance:
    wallet = db.get(Wallet, user.user_id)

    if not wallet:
        wallet = Wallet(user_id=user.user_id, balance_minor=0)
        db.add(wallet)
        db.commit()

    return WalletBalance.model_validate(wallet)

# def topup(amount: int, db: Session, user: User):

#     with transaction(db):
    
#         wallet = db.execute(Select(Wallet)
#                             .where(Wallet.user_id==user.user_id).
#                             with_for_update()
#                             ).scalar_one()
#         if wallet is None:
#             wallet = Wallet(user_id=user.user_id, balance_minor=amount)
#             db.add(wallet)
#             db.flush()
#         else:    
#             wallet.balance_minor += amount
        
#         db.add(WalletTransaction(user_id=user.user_id, type=WalletTransactionType.TOPUP, amount_minor=amount))
#         return wallet.balance_minor

def topup(db: Session, amount: int, user: User, idempotency_key=None) -> TopUpResponse:
    with transaction(db):
        key = reject_duplicate_key(db, WalletTransaction, user_id=user.user_id,
                                   idem_key=idempotency_key)

        wallet = money.ensure_wallets(db, [user.user_id])[user.user_id]
        wallet.balance_minor += amount
        tx = WalletTransaction(user_id=user.user_id,
                               type=WalletTransactionType.TOPUP,
                               amount_minor=amount,
                               idem_key=key)
        db.add(tx)

        db.flush()
        return TopUpResponse(
            user_id=user.user_id,
            balance_minor=wallet.balance_minor,
            transaction_id=tx.id,
        )
