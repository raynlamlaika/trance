from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.logging_config import setup_logging
from app import auth
from app.auth import CurrentUser, UserPublic
from app.models.base import base
from app.db.session import get_db, session
from app.db.database import engine, migrate_wallet_member_since
from app.services.pool.operations import check_pool_start
from app.routers import pool, internal, wallet, health, admin

from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from fastapi.responses import JSONResponse
import logging

setup_logging()
logger = logging.getLogger(__name__)

CORS_ORIGINS = [
    origin.strip()
    for origin in settings.CORS_ORIGIN.split(",")
    if origin.strip()
]

is_dev = settings.IS_DEV == "dev"

app = FastAPI(
    title         = "Pool Service",
    docs_url      = "/docs"         if is_dev else None,
    redoc_url     = "/redoc"        if is_dev else None,
    openapi_url   = "/openapi.json" if is_dev else None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# @app.middleware("http")
# async def log_body(request: Request, call_next):
#     for name, value in request.headers.items():
#         print(f"{name}: {value}")
#     body = await request.body()
#     print(f"REQUEST {request.method} {request.url.path} BODY:", body)
#     # re-create request with body so downstream can read it
#     async def receive():
#         return {"type": "http.request", "body": body}
#     request._receive = receive
#     response = await call_next(request)
#     return response

app.include_router(auth.router) # , include_in_schema=False

app.include_router(health.router)
app.include_router(pool.router)
app.include_router(wallet.router)
app.include_router(internal.router)
app.include_router(admin.router)


@app.get("/me", response_model=UserPublic, include_in_schema=False)
def read_me(user: CurrentUser) -> UserPublic:
    return user


# @app.get("/users", response_model=list[UserPublic], include_in_schema=False)
# def list_users(user: CurrentUser) -> list[UserPublic]:
#     return [UserPublic(id=user_id) for user_id in auth.USERS]

# auth.add_user(0)
# auth.add_user(1)
# auth.add_user(2)
# auth.add_user(3)
# auth.add_user(4)
# auth.add_user(5)






# @app.post("/items")
# async def log_single_request(request: Request):
#     body = await request.body()
    
#     print("Method:", request.method)
#     print("URL:", request.url)
#     print("Headers:", dict(request.headers))
#     print("Query Params:", dict(request.query_params))
#     print("Body:", body.decode("utf-8"))
    
#     return {"status": "received"}






#---------------------the project's code ------------------------




base.metadata.create_all(bind=engine)
migrate_wallet_member_since()
check_pool_start(session())



@app.exception_handler(IntegrityError)
async def integrity_error(request: Request, exc: IntegrityError) -> JSONResponse:
    logger.warning(
        "Integrity error on %s %s: %s",
        request.method, request.url.path, exc,
    )
    return JSONResponse(
        status_code=status.HTTP_409_CONFLICT,
        content={"detail": "Resource conflict"},
    )

@app.exception_handler(SQLAlchemyError)
async def database_error(request: Request, exc: SQLAlchemyError) -> JSONResponse:
    logger.error(
        "Database error on %s %s: %s",
        request.method, request.url.path, exc,
        exc_info=exc,
    )
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={"detail": "Database unavailable"},
    )

@app.exception_handler(Exception)
async def unexpected_error(request: Request, exc: Exception) -> JSONResponse:
    logger.error(
        "Unhandled error on %s %s: %s",
        request.method, request.url.path, exc,
        exc_info=exc,
    )
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal server error."},
    )
