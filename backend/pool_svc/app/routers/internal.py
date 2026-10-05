from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db import get_db
from app.schemas import (DisbursementOut, DisburseRequest, RepaymentRequest, SettlementResult)
from app.services import pool_svc, queued_w

router = APIRouter(prefix="/internal/v1", tags=["internal"])


@router.get("/sellt", response_model=SettlementResult)
def settl(db : Session = Depends(get_db)) -> SettlementResult:
    return queued_w._process_queued_withdrawals(db=db)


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


# @router.post("/repayment", response_model=DisbursementOut)
# def repayment(body: RepaymentRequest, db: Session = Depends(get_db)) -> DisbursementOut:
#     result = pool_svc.repayment(
#         db,
#         user_id=body.user_id,
#         amount=body.amount_minor,
#         principal_minor=body.principal_minor,
#         loan_id=body.loan_id,
#         idempotency_key=body.idempotency_key,
#     )
#     return result