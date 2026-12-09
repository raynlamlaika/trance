import httpx
import pytest
from sqlalchemy.orm import Session

from app.models import Notification
from app.services.notifications import client as notify_client


class _FakeClient:
    def __init__(self, response: httpx.Response):
        self._response = response

    def post(self, endpoint: str, json=None) -> httpx.Response:
        return self._response


def _response(status_code: int) -> httpx.Response:
    return httpx.Response(
        status_code,
        request=httpx.Request("POST", "http://auth.test/api/internal/auth"),
    )


@pytest.fixture
def use_test_session(monkeypatch, db_session):
    monkeypatch.setattr(
        notify_client,
        "session",
        lambda: Session(bind=db_session.get_bind()),
    )


def test_send_deletes_successful_notifications(
    db_session, use_test_session, monkeypatch
):
    notification = Notification(user_id="1", payload={"user_id": "1"})
    db_session.add(notification)
    db_session.commit()
    notification_id = notification.id

    monkeypatch.setattr(
        notify_client.notify_client,
        "post",
        lambda endpoint, json: _response(200),
    )

    assert notify_client._send() == [notification_id]

    db_session.expire_all()
    assert db_session.get(Notification, notification_id) is None


def test_send_keeps_notification_on_http_error(
    db_session, use_test_session, monkeypatch
):
    notification = Notification(user_id="1", payload={"user_id": "1"})
    db_session.add(notification)
    db_session.commit()

    monkeypatch.setattr(
        notify_client.notify_client,
        "post",
        lambda endpoint, json: _response(500),
    )

    assert notify_client._send() == []

    db_session.expire_all()
    assert db_session.get(Notification, notification.id) is not None


def test_send_keeps_notification_when_unreachable(
    db_session, use_test_session, monkeypatch
):
    notification = Notification(user_id="1", payload={"user_id": "1"})
    db_session.add(notification)
    db_session.commit()

    def _unreachable(endpoint, json):
        raise httpx.ConnectError(
            "no route", request=httpx.Request("POST", "http://x")
        )

    monkeypatch.setattr(notify_client.notify_client, "post", _unreachable)

    assert notify_client._send() == []

    db_session.expire_all()
    assert db_session.get(Notification, notification.id) is not None
