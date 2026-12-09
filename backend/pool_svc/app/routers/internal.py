from backend.pool_svc.app.schemas.wallet import WalletBalance
from backend.pool_svc.app.services.money import ensure_wallets
from fastapi import HTTPException, Response
from fastapi import APIRouter, BackgroundTasks, Depends
from sqlalchemy.orm import Session
from app.deps import get_current_user, User
from app.db.session import get_db
from app.schemas import DisbursementOut, DisburseRequest, RepaymentOut, RepaymentRequest
                         
from app.schemas import TransferRequest, TransferOut, PoolSummary
from app.services.pool.operations import (
    disburse as svc_disburse,
    repayment as svc_repayment,
    transfer as svc_transfer,
)
from app.services.wallet import get_member_balance as svc_get_member_balance
from app.services.wallet.user_deletion import anonymize_user
from app.services.queue.set, WalletStatustlement import  schedule_settlement
from app.models import Pool, WalletStatus, WalletStatus

router = APIRouter(prefix="/internal/v1", tags=["internal"])


@router.post("/disburse", response_model=DisbursementOut)
def disburse(
    body: DisburseRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DisbursementOut:
    if user.user_id != body.user_id:
        raise HTTPException(403, "User ID does not match token")

    result = svc_disburse(
        db,
        user_id=user.user_id,
        username=user.username,
        amount=body.amount_minor,
        loan_id=body.loan_id,
        idempotency_key=body.idempotency_key,
    )
    return result


@router.post("/transfer", response_model=list[TransferOut])
def transfer(body: TransferRequest, db: Session = Depends(get_db)) -> list[TransferOut]:
    results = svc_transfer(
        db,
        from_user_id=body.from_user_id,
        to_user_id=body.to_user_id,
        amount_minor=body.amount_minor,
        idempotency_key=body.idempotency_key,
    )
    return [TransferOut.model_validate(result) for result in results]


@router.post("/repayment", response_model=RepaymentOut)
def repayment(body: RepaymentRequest,
              bg: BackgroundTasks,
              user: User = Depends(get_current_user),
              db: Session = Depends(get_db)) -> RepaymentOut:
    if user.user_id != body.user_id:
        raise HTTPException(403, "User ID does not match token")

    result = svc_repayment(
        db,
        user_id=user.user_id,
        username=user.username,
        amount=body.amount_minor,
        principal=body.principal_minor,
        loan_id=body.loan_id,
        idempotency_key=body.idempotency_key,
    )
    schedule_settlement(bg)
    return result

@router.get("/pool", response_model=PoolSummary)
def get_pool_balance(db: Session =  Depends(get_db)):
    pool = db.get(Pool, 1)
    if not pool:
        raise HTTPException(404, "Pool not found")
    return pool

@router.get("/members/{user_id}")
def get_member_balance(user_id: int, db: Session = Depends(get_db)):
    member = svc_get_member_balance(db, user_id)

    print({"total_contributions": member.contribution_active / 100, "member_since" :  member.member_since })
    return {"total_contributions": member.contribution_active / 100, "member_since" : member.member_since }

@router.post("/wallets/{user_id}/freeze", response_model=WalletBalance)
def freeze_wallet(
    user_id: int,
    db: Session = Depends(get_db),
) -> WalletBalance:
    ids = [user_id]
    wallets = ensure_wallets(db, ids)
    if not wallets:
        raise HTTPException(404, "Wallet not found")
    if wallets[user_id].status == WalletStatus.DELETED:
        raise HTTPException(409, "Deleted wallets cannot be frozen")
    wallets[user_id].status = WalletStatus.FROZEN
    db.commit()
    # try:
    #     notify_users([{
    #         "targetedUserId": str(user_id),
    #         "type": "WALLET_FROZEN",
    #         "title": "Wallet Frozen",
    #         "body": "Your wallet has been frozen.",
    #         "link": "/wallet",
    #     }])
    # except Exception:
    #     logger.exception("Failed to send freeze notification")
    return WalletBalance.model_validate(wallets[user_id])

@router.post("/wallets/{user_id}/unfreeze", response_model=WalletBalance)
def unfreeze_wallet(
    user_id: int,
    db: Session = Depends(get_db),
) -> WalletBalance:
    ids = [user_id]
    wallets = ensure_wallets(db, ids)
    if not wallets:
        raise HTTPException(404, "Wallet not found")
    if wallets[user_id].status == WalletStatus.DELETED:
        raise HTTPException(409, "Deleted wallets cannot be unfrozen")
    wallets[user_id].status = WalletStatus.ACTIVE
    db.commit()
    # try:
    #     notify_users([{
    #         "targetedUserId": str(user_id),
    #         "type": "WALLET_UNFROZEN",
    #         "title": "Wallet Unfrozen",
    #         "body": "Your wallet has been unfrozen.",
    #         "link": "/wallet",
    #     }])
    # except Exception:
    #     logger.exception("Failed to send unfreeze notification")
    return WalletBalance.model_validate(wallets[user_id])

@router.post("/users/{user_id}/delete", status_code=204)
def delete_user(user_id: int, db: Session = Depends(get_db)) -> Response:
    """Anonymise a deleted user and mark their wallet deleted. Idempotent."""
    anonymize_user(db, user_id)
    return Response(status_code=204)