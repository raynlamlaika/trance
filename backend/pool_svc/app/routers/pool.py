from fastapi import APIRouter, BackgroundTasks, Depends, Query, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.deps import get_current_normal_user, User, get_current_user
from app.schemas import (
    ContributionOut, ContributionRequest, PoolSummary, WithdrawalOut,
    WithdrawalRequest
)
from app.services.pool.operations import (
    get_pool_summary as svc_get_pool_summary,
    contribute as svc_contribute,
    request_withdrawal as svc_request_withdrawal,
    svc_get_pool_transaction_count,
)
from app.services.history.queries import (
    get_contribute as svc_get_contribute,
    get_withdrawal as svc_get_withdrawal,
)
from app.services.queue.settlement import schedule_settlement

router = APIRouter(prefix="/m2/api/v1/pool", tags=["pool"])


@router.get("", response_model=PoolSummary)
def summary(db: Session = Depends(get_db), user: User = Depends(get_current_user)) -> PoolSummary:
    return svc_get_pool_summary(db)


@router.post("/contribute", response_model=ContributionOut, status_code=status.HTTP_201_CREATED)
def contribute(body: ContributionRequest, 
               bg: BackgroundTasks,
               user: User = Depends(get_current_normal_user), 
               db: Session = Depends(get_db)) -> ContributionOut:
    result = svc_contribute(db, user.user_id, body.amount, body.idempotency_key, username=user.username)
    schedule_settlement(bg)
    return result

@router.post("/withdrawal", response_model=WithdrawalOut, status_code=status.HTTP_201_CREATED)
def withdrawl(body: WithdrawalRequest,
             user: User = Depends(get_current_normal_user),
             db: Session = Depends(get_db)) -> WithdrawalOut:
    return svc_request_withdrawal(db, user.user_id, body.amount, body.idempotency_key, username=user.username)


@router.get("/contribute", response_model=list[ContributionOut])
def get_contribute(skip: int = Query(0, ge=0, lt=100),
                    limit: int = Query(1, ge=1, lt=50),
                    type: str = Query("ALL"),
                    order: str = Query("DESC"),
                    user: User = Depends(get_current_normal_user),
                    db: Session = Depends(get_db)) -> list[ContributionOut]:

    return svc_get_contribute(db, user.user_id, skip, limit, type, order)

@router.get("/withdrawal", response_model=list[WithdrawalOut])
def get_withdrawal(skip: int = Query(0, ge=0, lt=100),
                    limit: int = Query(1, ge=1, lt=50),
                    type: str = Query("ALL"),
                    order: str = Query("DESC"),
                    user: User = Depends(get_current_normal_user),
                    db: Session = Depends(get_db)) -> list[WithdrawalOut]:

    return svc_get_withdrawal(db, user.user_id, skip, limit, type, order)

@router.get("/count_pool_tx")
def count_pool_transactions(user: User = Depends(get_current_user),
                       db: Session = Depends(get_db)):
    return svc_get_pool_transaction_count(db)
