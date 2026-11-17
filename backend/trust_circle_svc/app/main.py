from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from .config import settings
from .models import base
from .db import get_db, session, engine
from .services import circle as circle_svc
from .routers import circles, health

CORS_ORIGINS = [
    origin.strip()
    for origin in settings.CORS_ORIGIN.split(",")
    if origin.strip()
]

scheduler = BackgroundScheduler()


def _run_due_job():
    db = session()
    try:
        circle_svc.run_due_circles(db)
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):

    scheduler.add_job(_run_due_job, CronTrigger(hour=0, minute=0, timezone="UTC"))
    # scheduler.add_job(_run_due_job, CronTrigger(minute="*/2", timezone="UTC"))
    scheduler.start()

    base.metadata.create_all(bind=engine)

    try:
        yield
    finally:
        scheduler.shutdown()

# is_dev = settings.IS_DEV == "dev"
is_dev = True

app = FastAPI(
    title         = "Trust Circle Service",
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