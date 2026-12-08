from sqlalchemy.orm import Session
from sqlalchemy import select, func, or_
from app.models import WalletTransaction, WalletTransactionType, Contribution, Withdrawal, WithdrawalStatus, ContributionStatus, PoolTransaction
from fastapi import HTTPException
from app.schemas.pool import WithdrawalOut
from app.schemas.transactions import PoolTransactionOut
from collections import defaultdict



def get_withdrawal(
    db: Session,
    user_id: int,
    skip: int,
    limit: int,
    type: str = "ALL",
    order: str = "DESC"
):

    tx_type = _normalize_withdrawal_status(type)
    tx_order = _normalize_order(order)
    stmt = select(Withdrawal).where(Withdrawal.user_id == user_id).offset(skip).limit(limit)

    if tx_type is not None:
        stmt = stmt.where(Withdrawal.status == tx_type)

    if tx_order == "ASC":
        stmt = stmt.order_by(Withdrawal.created_at.asc(), Withdrawal.id.asc())
    else:
        stmt = stmt.order_by(Withdrawal.created_at.desc(), Withdrawal.id.desc())

    items = db.scalars(stmt).all()
    return items


def get_contribute(
    db: Session,
    user_id: int,
    skip: int,
    limit: int,
    type: str = "ALL",
    order: str = "DESC"
):

    tx_type = _normalize_contribution_status(type)
    tx_order = _normalize_order(order)
    stmt = select(Contribution).where(Contribution.user_id == user_id).offset(skip).limit(limit)

    if tx_type is not None:
        stmt = stmt.where(Contribution.status == tx_type)

    if tx_order == "ASC":
        stmt = stmt.order_by(Contribution.created_at.asc(), Contribution.id.asc())
    else:
        stmt = stmt.order_by(Contribution.created_at.desc(), Contribution.id.desc())

    items = db.scalars(stmt).all()
    return items


def get_transactions(
    db: Session,
    user_id: int,
    skip: int = 0,
    limit: int = 50,
    type: str = "ALL",
    order: str = "DESC"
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
        stmt = stmt.order_by(WalletTransaction.created_at.asc(), WalletTransaction.id.asc())
    else:
        stmt = stmt.order_by(WalletTransaction.created_at.desc(), WalletTransaction.id.desc())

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


def _normalize_contribution_status(value: str) -> ContributionStatus | None:
    if value is None:
        return None
    value = value.strip().upper()
    if value == "ALL":
        return None
    try:
        return ContributionStatus(value)
    except ValueError:
        raise HTTPException(400, "Invalid type")


def _normalize_withdrawal_status(value: str) -> WithdrawalStatus | None:
    if value is None:
        return None
    value = value.strip().upper()
    if value == "ALL":
        return None
    try:
        return WithdrawalStatus(value)
    except ValueError:
        raise HTTPException(400, "Invalid type")


def _normalize_pool_type(value: str) -> str | None:
    if value is None:
        return None
    value = value.strip().upper()
    if value == "ALL":
        return None
    valid = {"CONTRIBUTION", "WITHDRAWAL", "DISBURSEMENT", "REPAYMENT"}
    if value not in valid:
        raise HTTPException(400, "Invalid type")
    return value


def _normalize_order(order: str) -> str:
    if order is None:
        return None
    Order = {"", "ASC", "DESC"}
    order = order.strip().upper()
    if order not in Order:
        raise HTTPException(400, "Invalid order")
    return order


def get_pool_transactions(
    db: Session,
    skip: int = 0,
    limit: int = 50,
    type: str = "ALL",
    order: str = "DESC",
    search: str = "",
) -> list[PoolTransactionOut]:
    tx_type = _normalize_pool_type(type)
    tx_order = _normalize_order(order)
    stmt = select(PoolTransaction).offset(skip).limit(limit)
    search_term = search.strip().lower()

    if search_term:
        pattern = f"%{search_term}%"
        stmt = stmt.where(
            or_(
                func.lower(func.coalesce(PoolTransaction.username, "")).like(pattern),
                func.lower(PoolTransaction.type).like(pattern),
            )
        )

    if tx_type is not None:
        stmt = stmt.where(PoolTransaction.type == tx_type)
    if tx_order == "ASC":
        stmt = stmt.order_by(PoolTransaction.created_at.asc(), PoolTransaction.id.asc())
    else:
        stmt = stmt.order_by(PoolTransaction.created_at.desc(), PoolTransaction.id.desc())
    return db.scalars(stmt).all()


def get_all_queued_withdrawals(db: Session, skip: int = 0, limit: int = 50):
    stmt = (
        select(Withdrawal)
        .where(Withdrawal.status == WithdrawalStatus.QUEUED)
        .order_by(Withdrawal.created_at.asc(), Withdrawal.user_id)
        .offset(skip)
        .limit(limit)
    )
    return db.scalars(stmt).all()

def get_all_queued_withdrawals_count(db: Session) -> int:
    stmt = select(func.count(Withdrawal.id)).where(Withdrawal.status == WithdrawalStatus.QUEUED)
    return db.scalars(stmt).one()
