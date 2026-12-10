from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.logging_config import setup_logging
from app.models.base import base
from app.db.session import session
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

app.include_router(health.router)
app.include_router(pool.router)
app.include_router(wallet.router)
app.include_router(internal.router)
app.include_router(admin.router)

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
