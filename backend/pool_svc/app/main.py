import os

from fastapi import FastAPI, Depends, Query
from fastapi.middleware.cors import CORSMiddleware

from . import auth
from .auth import CurrentUser, UserPublic

from .models import base
from .db import get_db, session, engine
from .deps import get_current_user

from .services import pool_svc

from .routers import (pool, internal, wallet)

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

app.include_router(pool.router)
app.include_router(wallet.router)
app.include_router(internal.router)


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



