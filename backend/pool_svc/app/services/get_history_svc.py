from sqlalchemy.orm import Session
from sqlalchemy import select, desc
from app.models import WalletTransaction, WalletTransactionType, Contribution, Withdrawal, WithdrawalStatus, PoolTransaction
from fastapi import HTTPException
from ..schemas import PoolTransactionOut, WithdrawalOut
from collections import defaultdict

# def get_transactions(db: Session, user_id: int, skip: int, limit: int):

#     stmt = select(WalletTransaction).where(WalletTransaction.user_id==user_id).offset(skip).limit(limit)
#     items = db.scalars(stmt).all()
#     return items

def get_withdrawal(db: Session, user_id: int, skip: int, limit: int):

    stmt = select(Withdrawal).where(Withdrawal.user_id==user_id).order_by(Withdrawal.created_at).offset(skip).limit(limit)
    items = db.scalars(stmt).all()
    return items

def get_contribute(db: Session, user_id: int, skip: int, limit: int):

    stmt = select(Contribution).where(Contribution.user_id==user_id).offset(skip).limit(limit)
    items = db.scalars(stmt).all()
    return items


# def get_transactions(db: Session, user_id: int, skip: int, limit: int, type: str = "ALL"):
#     stmt = (
#         select(WalletTransaction)
#         .where(WalletTransaction.user_id == user_id)
#         .order_by(WalletTransaction.created_at.desc(), WalletTransaction.id.desc())
#         .offset(skip)
#         .limit(limit)
#     )
#     return db.scalars(stmt).all()



def get_transactions(
    db: Session,
    user_id: int,
    skip: int = 0,
    limit: int = 50,
    type: str = "ALL",
    order : str = "DESC"
):

    tx_type = _normalize_type(type)
    tx_order = _normalize_order(order)
    stmt = (
        select(WalletTransaction)
        .where(WalletTransaction.user_id == user_id)
        .offset(skip)
        .limit(limit)
    )

    if tx_type is not None:
        stmt = stmt.where(WalletTransaction.type == tx_type)

    if tx_order == "ASC":
        stmt = stmt.order_by(WalletTransaction.created_at.asc(),  WalletTransaction.id.asc())
    else:
        stmt = stmt.order_by(WalletTransaction.created_at.desc(),  WalletTransaction.id.desc())
    return db.scalars(stmt).all()


def _normalize_type(value: str) -> WalletTransactionType | None:

    if value is None:
        return None
    value = value.strip().upper()
    if value == "ALL":
        return None
    try:
        return WalletTransactionType(value)
    except ValueError:
        raise HTTPException(400, "Invalid type")

def _normalize_order(order: str) -> str:
    if order is None:
        return None
    Order = {"", "ASC", "DESC"}
    order = order.strip().upper()
    if order not in Order:
        raise HTTPException(400, "Invalid order") 
    return order

def get_pool_transactions(db: Session, skip: int = 0, limit: int = 50) -> list[PoolTransactionOut]:
    stmt = (
        select(PoolTransaction)
        .order_by(desc(PoolTransaction.created_at), desc(PoolTransaction.id))
        .offset(skip)
        .limit(limit)
    )
    return db.scalars(stmt).all()


def get_all_queued_withdrawals(db: Session, skip: int = 0, limit: int = 50):
    stmt = (
        select(Withdrawal)
        .where(Withdrawal.status == WithdrawalStatus.QUEUED)
        .order_by(Withdrawal.created_at.asc(), Withdrawal.user_id)
        .offset(skip)
        .limit(limit)
    )
    withdrawls = db.scalars(stmt).all()
    result: dict[int, list[WithdrawalOut]] = defaultdict(list)
    for w in withdrawls:
        result[w.user_id].append(WithdrawalOut.model_validate(w))
    return result