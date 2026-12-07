import os


class Settings:
    DB_URL: str = os.environ.get("DB_URL_TC", "postgresql+psycopg://trust_circle_svc:12345678@localhost:5433/trust_circle")
    POOL_SVC_URL: str = os.environ.get("POOL_SVC_URL", "http://127.0.0.1:8000")
    AUTH_BASE_URL: str = os.environ.get("AUTH_BASE_URL", "http://localhost:3000")
    SERVICE_NAME: str = os.environ.get("SERVICE_NAME", "trust-circle-svc")
    CORS_ORIGIN: str = os.environ.get("CORS_ORIGIN", "http://localhost:5173")
    IS_DEV: str = os.environ.get("IS_DEV", "prod")
    NOTIFY_BASE_URL: str = os.environ.get("NOTIFY_BASE_URL", "http://localhost:8002")
    IS_TEST: str = os.environ.get("IS_TEST", "false")
    LOG_LEVEL: str = os.environ.get("LOG_LEVEL", "INFO")
    # Shared with the auth service; used to verify user access tokens locally.
    JWT_SECRET: str = os.environ.get("JWT_SECRET", "WWLXa8qvfOFS5mwk1x5dmR7Bx8QQwWahyXMJS8a5CBQWg+Xj")
    JWT_ALGO: str = os.environ.get("JWT_ALGO", "HS256")

settings = Settings()
