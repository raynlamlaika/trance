import httpx
import pytest
from sqlalchemy.orm import Session

from app.db.database import base
from app.models import Notification
from app.services.notifications import client as notify_client


def _response(status_code: int) -> httpx.Response:
    return httpx.Response(
        status_code,
        request=httpx.Request("POST", "http://notify.test/api/internal/notify"),
    )


@pytest.fixture
def use_test_session(monkeypatch, db_session):
    monkeypatch.setattr(
        notify_client,
        "session",
        lambda: Session(bind=db_session.get_bind()),
    )


def _payload() -> dict:
    return {
        "targetedUserId": "7",
        "username": "user_7",
        "type": "CIRCLE_PAYMENT",
        "title": "Circle Payment",
        "body": "user_7 paid 1 MLC to circle 1.",
        "link": "/circles",
    }


def test_notification_table_is_registered():
    assert "notification" in base.metadata.tables


def test_notify_users_persists_targeted_user_id(
    db_session, use_test_session, monkeypatch
):
    monkeypatch.setattr(
        notify_client._client,
        "post",
        lambda endpoint, json: _response(500),
    )

    notify_client.notify_users([_payload()])

    db_session.expire_all()
    row = db_session.query(Notification).one()
    assert row.user_id == "7"
    assert row.payload["targetedUserId"] == "7"


def test_notify_users_deletes_successful_notification(
    db_session, use_test_session, monkeypatch
):
    monkeypatch.setattr(
        notify_client._client,
        "post",
        lambda endpoint, json: _response(200),
    )

    notify_client.notify_users([_payload()])

    db_session.expire_all()
    assert db_session.query(Notification).count() == 0
