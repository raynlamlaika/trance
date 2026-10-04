from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    CORS_ORIGINS : str = "http://localhost:5173,http://localhost:3000"
    DB_URL: str = "postgresql+psycopg://micro:12345678@localhost:5433/mlend"
    jwt_pubkey: str = "buciewh74hb947&nruvnorvnrov88849Y&G&hhh"
    jwt_algo: str = "HS256"
    service_name: str = "pool-svc"

    class Config:
        env_file = ".env"

settings = Settings()