from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from . import auth
from .auth import CurrentUser, UserPublic
from .models import base
from .db import get_db, session, engine
from .services import pool_svc
from .routers import pool, internal, wallet, health, admin

from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from fastapi.responses import JSONResponse

CORS_ORIGINS = [
    origin.strip()
    for origin in settings.CORS_ORIGIN.split(",")
    if origin.strip()
]

# is_dev = settings.IS_DEV == "dev"
is_dev = True

app = FastAPI(
    title         = "Pool Service",
    docs_url      = "/docs"         if is_dev else None,
    redoc_url     = "/redoc"        if is_dev else None,
    openapi_url   = "/openapi.json" if is_dev else None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router) # , include_in_schema=False

app.include_router(health.router)
app.include_router(pool.router)
app.include_router(wallet.router)
app.include_router(internal.router)
app.include_router(admin.router)


@app.get("/me", response_model=UserPublic, include_in_schema=False)
def read_me(user: CurrentUser) -> UserPublic:
    return user


@app.get("/users", response_model=list[UserPublic], include_in_schema=False)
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



@app.exception_handler(IntegrityError)
async def integrity_error(request: Request, exc: IntegrityError) -> JSONResponse:

    return JSONResponse(
        status_code=status.HTTP_409_CONFLICT,
        content={"detail": "Resource conflict"},
    )

@app.exception_handler(SQLAlchemyError)
async def database_error(request: Request, exc: SQLAlchemyError) -> JSONResponse:
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={"detail": "Database unavailable"},
    )

@app.exception_handler(Exception)
async def unexpected_error(request: Request, exc: Exception) -> JSONResponse:
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal server error."},
    )