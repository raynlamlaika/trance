import os


class Settings:
    SECRET_KEY: str = os.environ.get("JWT_KEY")
    POOL_DB_URL: str = os.environ.get("DB_URL_POOL")
    JWT_ALGO: str = os.environ.get("JWT_ALGO")
    NOTIFY_BASE_URL: str = os.environ.get("NOTIFY_BASE_URL")
    AUTH_BASE_URL: str = os.environ.get("AUTH_BASE_URL")
    LOG_LEVEL: str = os.environ.get("LOG_LEVEL")

settings = Settings()
