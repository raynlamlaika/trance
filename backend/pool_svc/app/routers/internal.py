from fastapi import APIRouter, BackgroundTasks, Depends
from sqlalchemy.orm import Session
from app.db import get_db
from app.schemas import (DisbursementOut, DisburseRequest, RepaymentOut, RepaymentRequest, SettlementResult)
from app.services import pool_svc, queued_w
from app.services.queued_w import _mark_settlement_ran, schedule_settlement

router = APIRouter(prefix="/internal/v1", tags=["internal"])


# @router.get("/sellt", response_model=SettlementResult)
# def settl(db : Session = Depends(get_db)) -> SettlementResult:
#     _mark_settlement_ran()
#     return queued_w._process_queued_withdrawals(db=db)


@router.post("/disburse", response_model=DisbursementOut)
def disburse(body: DisburseRequest, db: Session = Depends(get_db)) -> DisbursementOut:

    result = pool_svc.disburse(
        db,
        user_id=body.user_id,
        amount=body.amount_minor,
        loan_id=body.loan_id,
        idempotency_key=body.idempotency_key,
    )
    return result


@router.post("/repayment", response_model=RepaymentOut)
def repayment(body: RepaymentRequest,
              bg: BackgroundTasks,
              db: Session = Depends(get_db)) -> RepaymentOut:

    result = pool_svc.repayment(
        db,
        user_id=body.user_id,
        amount=body.amount_minor,
        principal=body.principal_minor,
        loan_id=body.loan_id,
        idempotency_key=body.idempotency_key,
    )
    schedule_settlement(bg)
    return result