from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.db import get_db
from app.deps import get_current_normal_user, User
from app.schemas import TopUpRequest, TopUpResponse, WalletBalance, WalletTransactionOut, TransferOut
from app.services import wallet_svc, get_history_svc


router = APIRouter(prefix="/api/v1/wallet", tags=["wallet"])

@router.get("", response_model=WalletBalance)
def get_wallet_balance(db: Session = Depends(get_db),
                       user: User = Depends(get_current_normal_user)) -> WalletBalance:

    return wallet_svc.getWallet(db, user)

@router.post("/topup", response_model=TopUpResponse, status_code=status.HTTP_201_CREATED)
def add_balance(topup: TopUpRequest,
                db: Session = Depends(get_db),
                user: User = Depends(get_current_normal_user)) -> TopUpResponse:
    
    return wallet_svc.topup(amount=topup.amount, db=db, user=user,
                            idempotency_key=topup.idempotency_key)

@router.get("/transactions", response_model=list[WalletTransactionOut])
def get_transactions(skip: int = Query(0, ge=0, lt=100), 
                    limit: int = Query(1, ge=1, lt=50),
                    user: User = Depends(get_current_normal_user),
                    db: Session = Depends(get_db),
                    type: str = "ALL",
                    order: str = "DESC") -> list[WalletTransactionOut]:

    return get_history_svc.get_transactions(db, user.user_id, skip, limit, type=type, order=order)

# @router.post("/transfer", response_model=TransferOut)
# def send_mony(reciver_id: int, db : Session = Depends(get_db), sender: int)
