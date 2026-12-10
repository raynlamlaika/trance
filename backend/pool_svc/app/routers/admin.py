from fastapi import APIRouter, BackgroundTasks, Depends, Path, Query, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.deps import get_current_admin_user, User
from app.schemas.transactions import PoolTransactionOut, SettlementResult
from app.schemas.pool import WithdrawalOut
from app.schemas.wallet import WalletBalance
from app.models import WalletStatus
from app.services.pool.operations import admin_reject_withdrawal
from app.services.queue.settlement import _mark_settlement_ran, _process_queued_withdrawals
from app.services.history.queries import get_all_queued_withdrawals_count, get_pool_transactions, get_all_queued_withdrawals
from app.services.money import ensure_wallets
from app.services.notifications.client import notify_users
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/m2/api/v1/admin", tags=["admin"])


@router.get("/pool/history", response_model=list[PoolTransactionOut])
def pool_history(
    skip: int = Query(0, ge=0, lt=1000),
    limit: int = Query(1, ge=1, lt=200),
    order: str = Query("DESC"),
    type: str = Query("ALL"),
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin_user),
) -> list[PoolTransactionOut]:
    return get_pool_transactions(db, skip=skip, limit=limit, order=order, type=type)


@router.get("/withdrawals/queued", response_model=list[WithdrawalOut])
def queued_withdrawals(
    skip: int = Query(0, ge=0, lt=1000),
    limit: int = Query(1, ge=1, lt=200),
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin_user),
) -> list[WithdrawalOut]:
    return get_all_queued_withdrawals(db, skip=skip, limit=limit)


@router.post("/withdrawals/{withdrawal_id}/reject", response_model=WithdrawalOut)
def reject_withdrawal(
    withdrawal_id: str = Path(...),
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin_user),
) -> WithdrawalOut:
    return admin_reject_withdrawal(db, withdrawal_id)


@router.post("/settle", response_model=SettlementResult)
def settle(
    bg: BackgroundTasks,
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin_user),
) -> SettlementResult:
    _mark_settlement_ran()
    return _process_queued_withdrawals(db=db)


# @router.post("/wallets/{user_id}/freeze", response_model=WalletBalance)
# def freeze_wallet(
#     user_id: int = Path(...),
#     db: Session = Depends(get_db),
#     _admin: User = Depends(get_current_admin_user),
# ) -> WalletBalance:
#     ids = [user_id]
#     wallets = ensure_wallets(db, ids)
#     if not wallets:
#         raise HTTPException(404, "Wallet not found")
#     if wallets[user_id].status == WalletStatus.DELETED:
#         raise HTTPException(409, "Deleted wallets cannot be frozen")
#     wallets[user_id].status = WalletStatus.FROZEN
#     db.commit()
#     try:
#         notify_users([{
#             "targetedUserId": str(user_id),
#             "type": "WALLET_FROZEN",
#             "title": "Wallet Frozen",
#             "body": "Your wallet has been frozen.",
#             "link": "/wallet",
#         }])
#     except Exception:
#         logger.exception("Failed to send freeze notification")
#     return WalletBalance.model_validate(wallets[user_id])


# @router.post("/wallets/{user_id}/unfreeze", response_model=WalletBalance)
# def unfreeze_wallet(
#     user_id: int = Path(...),
#     db: Session = Depends(get_db),
#     _admin: User = Depends(get_current_admin_user),
# ) -> WalletBalance:
#     ids = [user_id]
#     wallets = ensure_wallets(db, ids)
#     if not wallets:
#         raise HTTPException(404, "Wallet not found")
#     if wallets[user_id].status == WalletStatus.DELETED:
#         raise HTTPException(409, "Deleted wallets cannot be unfrozen")
#     wallets[user_id].status = WalletStatus.ACTIVE
#     db.commit()
#     try:
#         notify_users([{
#             "targetedUserId": str(user_id),
#             "type": "WALLET_UNFROZEN",
#             "title": "Wallet Unfrozen",
#             "body": "Your wallet has been unfrozen.",
#             "link": "/wallet",
#         }])
#     except Exception:
#         logger.exception("Failed to send unfreeze notification")
#     return WalletBalance.model_validate(wallets[user_id])

@router.get("/withdrawals/queued/count")
def get_queued_withdrawals_count(
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin_user),
) -> int:
    return get_all_queued_withdrawals_count(db)