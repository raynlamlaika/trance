from fastapi import APIRouter, BackgroundTasks, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.transactions import (DisbursementOut, DisburseRequest, RepaymentOut, RepaymentRequest,
                         SettlementResult)
from app.schemas.wallet import TransferRequest, TransferOut
from app.services.pool.operations import (
    disburse as svc_disburse,
    repayment as svc_repayment,
    transfer as svc_transfer,
)
from app.services.queue.settlement import _mark_settlement_ran, schedule_settlement, _process_queued_withdrawals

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
