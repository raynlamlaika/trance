from fastapi import APIRouter, BackgroundTasks, Depends, Path, Query, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import Select
from app.db import get_db
from app.deps import get_current_admin_user, User
from app.schemas import PoolTransactionOut, WithdrawalOut, WalletBalance
from app.models import Wallet, WalletStatus
from app.services import pool_svc, queued_w, get_history_svc, money

router = APIRouter(prefix="/api/v1/admin", tags=["admin"])


@router.get("/pool/history", response_model=list[PoolTransactionOut])
def pool_history(
    skip: int = Query(0, ge=0, lt=1000),
    limit: int = Query(1, ge=1, lt=200),
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin_user),
) -> list[PoolTransactionOut]:
    return get_history_svc.get_pool_transactions(db, skip=skip, limit=limit)


@router.get("/withdrawals/queued", response_model=list[WithdrawalOut])
def queued_withdrawals(
    skip: int = Query(0, ge=0, lt=1000),
    limit: int = Query(1, ge=1, lt=200),
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin_user),
) -> list[WithdrawalOut]:
    return get_history_svc.get_all_queued_withdrawals(db, skip=skip, limit=limit)


@router.post("/withdrawals/{withdrawal_id}/reject", response_model=WithdrawalOut)
def reject_withdrawal(
    withdrawal_id: str = Path(...),
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin_user),
) -> WithdrawalOut:
    return pool_svc.admin_reject_withdrawal(db, withdrawal_id)


@router.post("/settle", response_model=queued_w.SettlementResult)
def settle(
    bg: BackgroundTasks,
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin_user),
) -> queued_w.SettlementResult:
    queued_w._mark_settlement_ran()
    return queued_w._process_queued_withdrawals(db=db)


@router.post("/wallets/{user_id}/freeze", response_model=WalletBalance)
def freeze_wallet(
    user_id: int = Path(...),
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin_user),
) -> WalletBalance:
    id = [user_id]
    wallets = money.ensure_wallets(db, id)
    if not wallets:
        raise HTTPException(404, "Wallet not found")
    wallets[0].status = WalletStatus.FROZEN
    db.commit()
    return WalletBalance.model_validate(wallets[0])


@router.post("/wallets/{user_id}/unfreeze", response_model=WalletBalance)
def unfreeze_wallet(
    user_id: int = Path(...),
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin_user),
) -> WalletBalance:
    id = [user_id]
    wallets = money.ensure_wallets(db, id)
    if not wallets:
        raise HTTPException(404, "Wallet not found")
    wallets[0].status = WalletStatus.ACTIVE
    db.commit()
    return WalletBalance.model_validate(wallets[0])
