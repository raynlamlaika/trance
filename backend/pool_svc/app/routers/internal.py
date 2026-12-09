from fastapi import HTTPException, Response

from fastapi import APIRouter, BackgroundTasks, Depends
from sqlalchemy.orm import Session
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
from app.services.queue.settlement import  schedule_settlement
from app.models import Pool

router = APIRouter(prefix="/internal/v1", tags=["internal"])


@router.post("/disburse", response_model=DisbursementOut)
def disburse(body: DisburseRequest, db: Session = Depends(get_db)) -> DisbursementOut:

    result = svc_disburse(
        db,
        user_id=body.user_id,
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
              db: Session = Depends(get_db)) -> RepaymentOut:

    result = svc_repayment(
        db,
        user_id=body.user_id,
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


@router.post("/users/{user_id}/delete", status_code=204)
def delete_user(user_id: int, db: Session = Depends(get_db)) -> Response:
    """Anonymise a deleted user and mark their wallet deleted. Idempotent."""
    anonymize_user(db, user_id)
    return Response(status_code=204)