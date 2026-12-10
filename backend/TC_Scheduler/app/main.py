from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy import inspect, text


from app.config import settings
from app.logging_config import setup_logging
from app.models.base import base
from app.db.database import engine, session
from app.services.circle.operations import run_due_circles

from app.routers import circles, circles_user, health, users
import logging

setup_logging()
logger = logging.getLogger(__name__)

CORS_ORIGINS = [
    origin.strip()
    for origin in settings.CORS_ORIGIN.split(",")
    if origin.strip()
]

scheduler = BackgroundScheduler()


def _migrate_database():
    base.metadata.create_all(bind=engine)

    required_columns = {
        "circle_name": "VARCHAR(255)",
        "rounds": "INTEGER NOT NULL DEFAULT 1",
        "creator_id": "INTEGER",
        "creator_name": "VARCHAR(255)",
        "current_round": "INTEGER NOT NULL DEFAULT 1",
        "suspended_at": "TIMESTAMP",
        "suspended_reason": "VARCHAR(255)",
    }

    with engine.begin() as connection:
        columns = {
            column["name"]
            for column in inspect(connection).get_columns("circles")
        }
        for name, definition in required_columns.items():
            if name not in columns:
                connection.execute(
                    text(f"ALTER TABLE circles ADD COLUMN {name} {definition}")
                )


def _run_due_job():

    db = session()
    try:
        run_due_circles(db)
    except Exception:
        logger.exception("Scheduled run_due_circles failed")
    finally:
        db.close()


is_test = settings.IS_TEST.lower() == "true"

@asynccontextmanager
async def lifespan(app: FastAPI):

    if is_test:
        scheduler.add_job(_run_due_job, CronTrigger(second="*/20", timezone="UTC"))
    else:
        scheduler.add_job(_run_due_job, CronTrigger(hour=0, minute=0, timezone="UTC"))
    _migrate_database()


    logger.info(
        "Trust Circle scheduler started (is_test=%s, cadence=%s)",
        is_test, "every second" if is_test else "daily at 00:00 UTC",
    )
    scheduler.start()

    try:
        yield
    finally:
        scheduler.shutdown()
        logger.info("Trust Circle scheduler stopped")

is_dev = settings.IS_DEV == "dev"

app = FastAPI(
    title         = "Trust Circle Scheduler Service",
    lifespan      = lifespan,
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

app.include_router(health.router)
app.include_router(circles.router)
app.include_router(circles_user.router)
app.include_router(users.router)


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
