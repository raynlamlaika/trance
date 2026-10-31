import os


class Settings:
    DB_URL: str = os.environ.get(
        "DB_URL",
        "postgresql+psycopg://trust_circle_svc:12345678@localhost:5433/trust_circle",
    )
    POOL_SVC_URL: str = os.environ.get(
        "POOL_SVC_URL",
        "http://127.0.0.1:8000",
    )
    SERVICE_NAME: str = os.environ.get("SERVICE_NAME", "trust-circle-svc")
    CORS_ORIGIN: str = os.environ.get(
        "CORS_ORIGIN",
        "http://localhost:5173",
    )


settings = Settings()
