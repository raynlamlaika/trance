from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from sqlalchemy.exc import IntegrityError, SQLAlchemyError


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



def _run_due_job():

    db = session()
    try:
        run_due_circles(db)
    except Exception:
        logger.exception("Scheduled run_due_circles failed")
    finally:
        db.close()


def _schedule_due_job() -> None:
    scheduler.add_job(
        _run_due_job,
        CronTrigger(hour=0, minute=0, timezone="UTC"),
        id="run-due",
        replace_existing=True,
        coalesce=True,
        misfire_grace_time=3600,
        max_instances=1,
    )


@asynccontextmanager
async def lifespan(app: FastAPI):

    _schedule_due_job()

    base.metadata.create_all(bind=engine)


    logger.info("Trust Circle scheduler started (cadence=daily at 00:00 UTC)")
    scheduler.start()
    _run_due_job()

    try:
        yield
    finally:
        scheduler.shutdown()
        logger.info("Trust Circle scheduler stopped")

app = FastAPI(
    title         = "Trust Circle Scheduler Service",
    lifespan      = lifespan,
    docs_url      = None,
    redoc_url     = None,
    openapi_url   = None,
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
