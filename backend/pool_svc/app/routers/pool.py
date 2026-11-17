from fastapi import APIRouter, BackgroundTasks, Depends, Query, status
from sqlalchemy.orm import Session
from app.db import get_db
from app.deps import get_current_normal_user, User
from app.schemas import (ContributionOut, ContributionRequest, PoolSummary, WithdrawalOut,
                         WithdrawalRequest)
from app.services import pool_svc, get_history_svc
from app.services.queued_w import schedule_settlement

router = APIRouter(prefix="/api/v1/pool", tags=["pool"])


@router.get("", response_model=PoolSummary)
def summary(db: Session = Depends(get_db)) -> PoolSummary:
    return pool_svc.get_pool_summary(db)

@router.post("/contribute", response_model=ContributionOut, status_code=status.HTTP_201_CREATED)
def contribute(body: ContributionRequest, 
               bg: BackgroundTasks,
               user: User = Depends(get_current_normal_user), 
               db: Session = Depends(get_db)) -> ContributionOut:
    result = pool_svc.contribute(db, user.user_id, body.amount, body.idempotency_key, username=user.username)
    schedule_settlement(bg)
    return result

@router.post("/withdrawal", response_model=WithdrawalOut, status_code=status.HTTP_201_CREATED)
def withdrawl(body: WithdrawalRequest,
             user: User = Depends(get_current_normal_user),
             db: Session = Depends(get_db)) -> WithdrawalOut:
    return pool_svc.request_withdrawal(db, user.user_id, body.amount, body.idempotency_key, username=user.username)


@router.get("/contribute", response_model=list[ContributionOut])
def get_contribute(skip: int = Query(0, ge=0, lt=100),
                    limit: int = Query(1, ge=1, lt=50),
                    type: str = Query("ALL"),
                    order: str = Query("DESC"),
                    user: User = Depends(get_current_normal_user),
                    db: Session = Depends(get_db)) -> list[ContributionOut]:

    return get_history_svc.get_contribute(db, user.user_id, skip, limit, type, order)

@router.get("/withdrawal", response_model=list[WithdrawalOut])
def get_withdrawal(skip: int = Query(0, ge=0, lt=100),
                    limit: int = Query(1, ge=1, lt=50),
                    type: str = Query("ALL"),
                    order: str = Query("DESC"),
                    user: User = Depends(get_current_normal_user),
                    db: Session = Depends(get_db)) -> list[WithdrawalOut]:

    return get_history_svc.get_withdrawal(db, user.user_id, skip, limit, type, order)