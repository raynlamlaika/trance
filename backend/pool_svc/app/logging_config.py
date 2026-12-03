import logging

from app.config import settings


def setup_logging() -> None:
    """Configure a consistent root logger for the service.

    Level is controlled by the LOG_LEVEL env var (default INFO). If a handler
    is already present (e.g. uvicorn), we only raise the level instead of
    installing a duplicate handler.
    """
    level = getattr(logging, str(settings.LOG_LEVEL).upper(), logging.INFO)

    root = logging.getLogger()
    if not root.handlers:
        handler = logging.StreamHandler()
        handler.setFormatter(
            logging.Formatter(
                fmt="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
                datefmt="%Y-%m-%dT%H:%M:%S",
            )
        )
        root.addHandler(handler)
    root.setLevel(level)
