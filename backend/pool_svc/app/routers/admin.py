from typing import Literal

from fastapi import APIRouter, BackgroundTasks, Depends, Path, Query, Response
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.deps import get_current_admin_user, User
from app.schemas.transactions import PoolTransactionOut, SettlementResult
from app.schemas.pool import WithdrawalOut
from app.services.pool.operations import admin_reject_withdrawal
from app.services.queue.settlement import _mark_settlement_ran, _process_queued_withdrawals
from app.services.history.queries import get_all_queued_withdrawals_count, get_pool_transactions, get_all_queued_withdrawals, _normalize_pool_type
from app.services.history.export import pool_transactions_csv

router = APIRouter(prefix="/m2/api/v1/admin", tags=["admin"])


@router.get("/pool/history", response_model=list[PoolTransactionOut])
def pool_history(
    skip: int = Query(0, ge=0, lt=1000),
    limit: int = Query(1, ge=1, lt=200),
    order: str = Query("DESC"),
    type: str = Query("ALL"),
    search: str = Query("", max_length=100),
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin_user),
) -> list[PoolTransactionOut]:
    return get_pool_transactions(
        db, skip=skip, limit=limit, order=order, type=type, search=search
    )

@router.get("/pool/history/export")
def export_pool_history(
    range_days: Literal["7", "30", "90"] = Query("7", alias="range"),
    type: str = Query("ALL"),
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin_user),
):
    tx_type = _normalize_pool_type(type)
    csv_text = pool_transactions_csv(db, int(range_days), tx_type)
    return Response(
        content=csv_text,
        media_type="text/csv",
        headers={
            "Content-Disposition": (
                'attachment; filename="PoolTransaction.csv"'
            )
        },
    )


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


@router.get("/withdrawals/queued/count")
def get_queued_withdrawals_count(
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin_user),
) -> int:
    return get_all_queued_withdrawals_count(db)