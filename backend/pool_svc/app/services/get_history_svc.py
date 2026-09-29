from sqlalchemy.orm import Session
from sqlalchemy import Select
from app.models import WalletTransaction, Withdrawal, Contribution

def get_transactions(db: Session, user_id: int, skip: int, limit: int):

    stmt = Select(WalletTransaction).where(WalletTransaction.user_id==user_id).offset(skip).limit(limit)
    items = db.scalars(stmt).all()
    return items

def get_withdrawal(db: Session, user_id: int, skip: int, limit: int):

    stmt = Select(Withdrawal).where(Withdrawal.user_id==user_id).offset(skip).limit(limit)
    items = db.scalars(stmt).all()
    return items

def get_contribute(db: Session, user_id: int, skip: int, limit: int):

    stmt = Select(Contribution).where(Contribution.user_id==user_id).offset(skip).limit(limit)
    items = db.scalars(stmt).all()
    return items