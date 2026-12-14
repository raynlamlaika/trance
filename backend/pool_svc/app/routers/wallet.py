from typing import Literal

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.deps import User, get_current_normal_or_contributor_user
from app.schemas.wallet import (
    TopUpRequest,
    TopUpResponse,
    WalletBalance,
    WalletTransactionOut,
)
from app.services.wallet.operations import topup as svc_topup, getWallet, svc_get_wallet_transaction_count
from app.services.history.queries import get_transactions as svc_get_transactions, _normalize_type
from app.services.history.export import wallet_transactions_csv


router = APIRouter(prefix="/m2/api/v1/wallet", tags=["wallet"])

@router.get("", response_model=WalletBalance)
def get_wallet_balance(db: Session = Depends(get_db),
                       user: User = Depends(get_current_normal_or_contributor_user)) -> WalletBalance:

    return getWallet(db, user)

@router.post("/topup", response_model=TopUpResponse, status_code=status.HTTP_201_CREATED)
def add_balance(topup_req: TopUpRequest,
                db: Session = Depends(get_db),
                user: User = Depends(get_current_normal_or_contributor_user)) -> TopUpResponse:
    
    return svc_topup(db=db, amount=topup_req.amount, user=user,
                     idempotency_key=topup_req.idempotency_key)

@router.get("/transactions", response_model=list[WalletTransactionOut])
def get_transactions(skip: int = Query(0, ge=0, lt=100), 
                    limit: int = Query(1, ge=1, lt=50),
                    user: User = Depends(get_current_normal_or_contributor_user),
                    db: Session = Depends(get_db),
                    type: str = "ALL",
                    order: str = "DESC") -> list[WalletTransactionOut]:
    return svc_get_transactions(db, user.user_id, skip, limit, type=type, order=order)

@router.get("/transactions/export")
def export_transactions(
    range_days: Literal["7", "30", "90"] = Query("7", alias="range"),
    type: str = Query("ALL"),
    user: User = Depends(get_current_normal_or_contributor_user),
    db: Session = Depends(get_db),
):
    tx_type = _normalize_type(type)
    csv_text = wallet_transactions_csv(db, user.user_id, int(range_days), tx_type)
    return Response(
        content=csv_text,
        media_type="text/csv",
        headers={
            "Content-Disposition": (
                'attachment; filename="WalletTransactions.csv"'
            )
        },
    )


@router.get("/count_wallet_tx")
def count_wallettransactions(user: User = Depends(get_current_normal_or_contributor_user),
                       db: Session = Depends(get_db)):
    return svc_get_wallet_transaction_count(db, user.user_id)