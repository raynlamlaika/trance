from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base

from app.config import settings

engine = create_engine(settings.POOL_DB_URL)
base = declarative_base()

