import os

from fastapi import FastAPI, Depends, Query
from fastapi.middleware.cors import CORSMiddleware

from . import auth
from .auth import CurrentUser, UserPublic

from .models import base
from .db import get_db, session, engine
from .deps import get_current_user, User
from sqlalchemy.orm import Session
from .schemas import (TopUpRequest, WalletBalance, PoolSummary, ContributionRequest, WithdrawalRequest,
                      DisburseRequest, RepaymentRequest)
from .services import wallet_svc, pool_svc, get_history_svc, queued_w

CORS_ORIGINS = [
    origin.strip()
    for origin in os.environ.get(
        "CORS_ORIGINS", "http://localhost:5173,http://localhost:3000"
    ).split(",")
    if origin.strip()
]

app = FastAPI(title="Pool Service") # , root_path="/api/v1"
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth.router)


@app.get("/me", response_model=UserPublic)
def read_me(user: CurrentUser) -> UserPublic:
    return user


@app.get("/users", response_model=list[UserPublic])
def list_users(user: CurrentUser) -> list[UserPublic]:
    return [UserPublic(id=user_id) for user_id in auth.USERS]

auth.add_user(0)
auth.add_user(1)
auth.add_user(2)
auth.add_user(3)
auth.add_user(4)
auth.add_user(5)





#---------------------the project's code ------------------------


base.metadata.create_all(bind=engine)
pool_svc.check_pool_start(session())

@app.get("/wallet")
def get_wallet_balance(db: Session = Depends(get_db),
                       user: User = Depends(get_current_user)) -> WalletBalance:

    return wallet_svc.getWallet(db, user)

@app.post("/wallet/topup")
def add_balance(topup: TopUpRequest,
                db: Session = Depends(get_db),
                user: User = Depends(get_current_user)):

    wallet_svc.topup(amount=topup.amount, db=db, user=user)
    return "Your money is in my pocket"

@app.get("/wallet/transactions")
def get_transactions(skip: int = Query(0, ge=0, lt=100), 
                    limit: int = Query(1, ge=1, lt=50),
                    user: User = Depends(get_current_user),
                    db: Session = Depends(get_db)):

    return get_history_svc.get_transactions(db, user.user_id, skip, limit)




@app.get("/pool", response_model=PoolSummary)
def summary(db: Session = Depends(get_db)):
    return pool_svc.get_pool_summary(db)

@app.post("/pool/contribute")
def contribute(body: ContributionRequest, 
               user: User = Depends(get_current_user), 
               db: Session = Depends(get_db)):
    return pool_svc.contribute(db, user.user_id, body.amount, body.idempotency_key)

@app.post("/pool/withdrawal")
def withdrawl(body: WithdrawalRequest,
             user: User = Depends(get_current_user),
             db: Session = Depends(get_db)):
    return pool_svc.request_withdrawal(db, user.user_id, body.amount, body.idempotency_key)


# Get  methods

@app.get("/pool/contribute")
def get_contribute(skip: int = Query(0, ge=0, lt=100), 
                    limit: int = Query(1, ge=1, lt=50),
                    user: User = Depends(get_current_user),
                    db: Session = Depends(get_db)):

    return get_history_svc.get_contribute(db, user.user_id, skip, limit)

@app.get("/pool/withdrawal")
def get_withdrawal(skip: int = Query(0, ge=0, lt=100), 
                    limit: int = Query(1, ge=1, lt=50),
                    user: User = Depends(get_current_user),
                    db: Session = Depends(get_db)):

    return get_history_svc.get_withdrawal(db, user.user_id, skip, limit)

@app.get("/sellt")
def settl(db : Session = Depends(get_db)):
    return queued_w._process_queued_withdrawals(db=db)


@app.post("/internal/disburse")
def disburse(body: DisburseRequest, 
            db: Session = Depends(get_db)):

    result = pool_svc.disburse(
        db,
        user_id=body.user_id,
        amount=body.amount_minor,
        loan_id=body.loan_id,
        idempotency_key=body.idempotency_key,
    )
    return result


@app.post("/internal/repayment")
def repayment(body: RepaymentRequest,
            db: Session = Depends(get_db)):
    result = pool_svc.repayment(
        db,
        user_id=body.user_id,
        amount=body.amount_minor,
        principal_minor=body.principal_minor,
        loan_id=body.loan_id,
        idempotency_key=body.idempotency_key,
    )
    return result