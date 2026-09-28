import os

from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware

from . import auth
from .auth import CurrentUser, UserPublic

from .models import Wallet, WalletTransaction
from .db import get_db
from .deps import get_current_user, User
from sqlalchemy.orm import Session
from sqlalchemy import Select
from .schemas import TopUpRequest

CORS_ORIGINS = [
    origin.strip()
    for origin in os.environ.get(
        "CORS_ORIGINS", "http://localhost:5173,http://localhost:3000"
    ).split(",")
    if origin.strip()
]

app = FastAPI(title="Pool Service")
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


auth.add_user(1)
auth.add_user(2)
auth.add_user(3)
auth.add_user(4)
auth.add_user(5)





#---------------------the project's code ------------------------


@app.get("/wallet")
def get_wallet_balance(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    wallet = db.get(Wallet, user.user_id)

    if not wallet:
        wallet = Wallet(user_id=user.user_id, balance_minor=0)
        db.add(wallet)
        db.commit()
    return wallet

@app.post("/topup")
def add_balance(toup: TopUpRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    wallet: Wallet = db.get(Wallet, user.user_id)
    wallet.balance_minor += toup.amount
    db.flush()

    # wallettrans = db.execute(Select(WalletTransaction).where(WalletTransaction.user_id == user.user_id)).one_or_none()
    # if not wallettrans:
    db.add(WalletTransaction(user_id=user.user_id, type="TOPUP", amount_minor=toup.amount))
    # else:
    #     wallettrans.amount_minor=toup.amount
    db.commit()
    return "Your money is in my pocket"

