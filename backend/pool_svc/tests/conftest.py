import os

os.environ.setdefault("IS_TEST", "true")
os.environ.setdefault("DB_URL_POOL", "sqlite:///./test_pool_app.db")

import pytest
from datetime import datetime, timedelta, timezone

import jwt
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.db.database import base
from app.db.session import get_db
from app.config import settings
from app.models.pool import Pool


SQLALCHEMY_DATABASE_URL = "sqlite:///./test_pool.db"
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
    db = TestingSessionLocal()
    try:
        db.add(Pool(id=1))
        db.commit()
    finally:
        db.close()
    yield


class _AuthResponse:
    def __init__(self, status_code, payload=None):
        self.status_code = status_code
        self._payload = payload or {}
        self.text = str(self._payload)

    def json(self):
        return self._payload


@pytest.fixture(autouse=True)
def _mock_user_identity(monkeypatch):
    from app.services import auth_client

    usernames = {1: "testuser", 2: "otheruser"}

    def _get(path):
        user_id = int(path.split("/")[-2])
        return _AuthResponse(
            200,
            {
                "user_id": user_id,
                "username": usernames.get(user_id, f"user{user_id}"),
                "status": "active",
            },
        )

    monkeypatch.setattr(auth_client._client, "get", _get)


@pytest.fixture(autouse=True)
def _mock_contribution_role(monkeypatch):
    from app.services.pool import operations

    monkeypatch.setattr(
        operations, "send_add_contribution_role", lambda user_id: True
    )


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def _make_token(role: str, user_id: int = 1, username: str = "testuser") -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "id": str(user_id),
        "role": role,
        "username": username,
        "tokenType": "access",
        "iat": now,
        "exp": now + timedelta(minutes=60),
    }
    return str(jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.JWT_ALGO))


@pytest.fixture
def auth_headers():
    """Mock JWT token for a normal user."""
    return {"Authorization": f"Bearer {_make_token('user')}"}


@pytest.fixture
def user2_headers():
    """Mock JWT token for a second normal user."""
    return {"Authorization": f"Bearer {_make_token('user', user_id=2, username='otheruser')}"}


@pytest.fixture
def contributor_headers():
    """Mock JWT token for a contributor user."""
    return {"Authorization": f"Bearer {_make_token('contributor')}"}


@pytest.fixture
def admin_headers():
    """Mock JWT token for an admin user."""
    return {"Authorization": f"Bearer {_make_token('admin')}"}


@pytest.fixture
def db_session():
    db = TestingSessionLocal()
    yield db
    db.close()
