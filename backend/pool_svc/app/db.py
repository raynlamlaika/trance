import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from contextlib import contextmanager

db_url = os.getenv(
    "DB_URL",
    "postgresql+psycopg://micro:12345678@localhost:5433/mlend",
)
engine = create_engine(db_url,
                pool_pre_ping=True,
                future=True,
                isolation_level="READ COMMITTED",
                connect_args={"connect_timeout": 5})

session = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)

def get_db():
    db = session()
    try:
        yield db
    finally:
        db.close()


@contextmanager
def transaction(db: Session):

    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    