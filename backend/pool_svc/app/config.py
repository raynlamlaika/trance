import os


class Settings:
    SECRET_KEY: str = os.environ.get("JWT_KEY", "buciewh74hb947&nruvn88849Y&G&hhh")
    POOL_DB_URL: str = os.environ.get("DB_URL_POOL", "postgresql+psycopg://micro:12345678@localhost:5433/mlend")
    JWT_ALGO: str = os.environ.get("JWT_ALGO", "HS256")
    NOTIFY_BASE_URL: str = os.environ.get("NOTIFY_BASE_URL", "http://localhost:8002")
    AUTH_BASE_URL: str = os.environ.get("AUTH_BASE_URL", "http://localhost:3000")

    LOG_LEVEL: str = os.environ.get("LOG_LEVEL", "INFO")


settings = Settings()
