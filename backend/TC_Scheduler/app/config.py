import os


class Settings:
    DB_URL: str = os.environ.get("DB_URL_TC")
    POOL_SVC_URL: str = os.environ.get("POOL_SVC_URL")
    AUTH_BASE_URL: str = os.environ.get("AUTH_BASE_URL")
    CORS_ORIGIN: str = os.environ.get("CORS_ORIGIN")
    NOTIFY_BASE_URL: str = os.environ.get("NOTIFY_BASE_URL")
    LOG_LEVEL: str = os.environ.get("LOG_LEVEL")
    JWT_SECRET: str = os.environ.get("JWT_SECRET")
    JWT_ALGO: str = os.environ.get("JWT_ALGO")

settings = Settings()
