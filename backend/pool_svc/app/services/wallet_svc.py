from app.db import transaction
from app.deps import User
from sqlalchemy.orm import Session
from sqlalchemy import Select
from app.models import Wallet, WalletTransaction
from app.schemas import WalletBalance



def getWallet(db: Session, user: User) -> WalletBalance:
    wallet = db.get(Wallet, user.user_id)

    if not wallet:
        wallet = Wallet(user_id=user.user_id, balance_minor=0)
        db.add(wallet)
        db.commit()
        # print(wallet.balance_minor)
    return WalletBalance(balance_minor=(wallet.balance_minor))

def topup(amount: int, db: Session, user: User):
    # wallet = db.get(Wallet, user.user_id)
    # wallet = getWallet(db, user)
    # wallet.balance_minor += amount
    # db.flush()

    with transaction(db):
    
        wallet = db.execute(Select(Wallet).where(Wallet.user_id==user.user_id).with_for_update()).scalar_one()
        if wallet is None:
            wallet = Wallet(user_id=user.user_id, balance_minor=amount)
            db.add(wallet)
            db.flush()
        else:    
            wallet.balance_minor += amount
        
        db.add(WalletTransaction(user_id=user.user_id, type="TOPUP", amount_minor=amount))

    # wallettrans = db.execute(Select(WalletTransaction).where(WalletTransaction.user_id == user.user_id)).one_or_none()
    # if not wallettrans:
        
    # else:
    #     wallettrans.amount_minor=toup.amount
