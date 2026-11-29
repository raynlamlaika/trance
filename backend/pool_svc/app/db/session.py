from contextlib import contextmanager
from sqlalchemy.orm import sessionmaker, Session

from app.db.database import engine

session = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    db = session()
    try:
        yield db
    finally:
        db.close()


@contextmanager
def transaction(db: Session):
    """Context manager for database transactions.
    
    Commits on success, rolls back on exception.
    """
    try:
        yield
        db.commit()
    except Exception:
        db.rollback()
        raise
