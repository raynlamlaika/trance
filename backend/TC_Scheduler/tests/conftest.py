import os

os.environ.setdefault("IS_TEST", "true")
os.environ.setdefault("DB_URL_TC", "sqlite:///./test_circle_app.db")
os.environ.setdefault("JWT_SECRET", "test-secret-shared-with-auth-0123456789abcdef")
os.environ.setdefault("JWT_ALGO", "HS256")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.db.database import base, get_db
from app.services.circle import operations as circle_ops


SQLALCHEMY_DATABASE_URL = "sqlite:///./test_circle.db"
test_engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(
    autocommit=False, autoflush=False, bind=test_engine
)


def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def _fresh_db():
    base.metadata.drop_all(bind=test_engine)
    base.metadata.create_all(bind=test_engine)
    yield


@pytest.fixture(autouse=True)
def _stub_pool_transfer(monkeypatch):
    """Pool Service is a separate microservice; stub the HTTP call in unit tests."""
    monkeypatch.setattr(circle_ops, "_transfer_to_pool_svc", lambda *args, **kwargs: None)
    yield


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture
def db_session():
    db = TestingSessionLocal()
    yield db
    db.close()
