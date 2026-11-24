from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.deps import get_current_normal_user, User
from app.schemas.wallet import TopUpRequest, TopUpResponse, WalletBalance, WalletTransactionOut, TransferOut
from app.services.wallet.operations import topup as svc_topup, getWallet
from app.services.history.queries import get_transactions as svc_get_transactions
from app.services.pool.operations import transfer as svc_transfer


router = APIRouter(prefix="/api/v1/wallet", tags=["wallet"])

@router.get("", response_model=WalletBalance)
def get_wallet_balance(db: Session = Depends(get_db),
                       user: User = Depends(get_current_normal_user)) -> WalletBalance:

    return getWallet(db, user)

@router.post("/topup", response_model=TopUpResponse, status_code=status.HTTP_201_CREATED)
def add_balance(topup_req: TopUpRequest,
                db: Session = Depends(get_db),
                user: User = Depends(get_current_normal_user)) -> TopUpResponse:
    
    return svc_topup(db=db, amount=topup_req.amount, user=user,
                     idempotency_key=topup_req.idempotency_key)

@router.get("/transactions", response_model=list[WalletTransactionOut])
def get_transactions(skip: int = Query(0, ge=0, lt=100), 
                    limit: int = Query(1, ge=1, lt=50),
                    user: User = Depends(get_current_normal_user),
                    db: Session = Depends(get_db),
                    type: str = "ALL",
                    order: str = "DESC") -> list[WalletTransactionOut]:

    return svc_get_transactions(db, user.user_id, skip, limit, type=type, order=order)

@router.post("/transfer", response_model=TransferOut, status_code=status.HTTP_201_CREATED)
def transfer_funds(to_user_id: int,
                   amount: int,
                   idempotency_key: str,
                   db: Session = Depends(get_db),
                   user: User = Depends(get_current_normal_user)) -> TransferOut:
    
    result = svc_transfer(db=db, from_user_id=[int(user.user_id)], to_user_id=to_user_id, amount_minor=amount * 100, idempotency_key=idempotency_key)
    return TransferOut.model_validate(result.pop())