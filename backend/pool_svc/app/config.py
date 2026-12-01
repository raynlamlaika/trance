import os


class Settings:
    SECRET_KEY: str = os.environ.get("JWT_KEY", "buciewh74hb947&nruvn88849Y&G&hhh")
    POOL_DB_URL: str = os.environ.get("DB_URL_POOL", "postgresql+psycopg://micro:12345678@localhost:5433/mlend")
    CORS_ORIGIN: str = os.environ.get("CORS_ORIGIN", "http://localhost:5173")
    JWT_ALGO: str = os.environ.get("JWT_ALGO", "HS256")
    SERVICE_NAME: str = os.environ.get("SERVICE_NAME", "pool-svc")
    IS_DEV: str = os.environ.get("IS_DEV", "prod")
    NOTIFY_BASE_URL: str = os.environ.get("NOTIFY_BASE_URL", "http://localhost:8002")
    AUTH_BASE_URL: str = os.environ.get("AUTH_BASE_URL", "http://localhost:3000")

    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.environ.get("ACCESS_TOKEN_EXPIRE_MINUTES", "240"))
    REFRESH_TOKEN_EXPIRE_MINUTES: int = int(os.environ.get("REFRESH_TOKEN_EXPIRE_MINUTES", "10080"))
    AUTH_COOKIE_NAME: str = os.environ.get("AUTH_COOKIE_NAME", "accessToken")
    AUTH_REFRESH_COOKIE_NAME: str = os.environ.get("AUTH_REFRESH_COOKIE_NAME", "refreshToken")
    AUTH_COOKIE_SECURE: str = os.environ.get("AUTH_COOKIE_SECURE", "false")
    AUTH_COOKIE_SAMESITE: str = os.environ.get("AUTH_COOKIE_SAMESITE", "lax")
    IS_TEST: str = os.environ.get("IS_TEST", "false")
    LOG_LEVEL: str = os.environ.get("LOG_LEVEL", "INFO")


settings = Settings()
