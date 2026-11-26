import httpx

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


def test_send_returns_true_on_success():
    assert notify_client._send(
        {"user_id": "1"}, client=_FakeClient(_response(200)), endpoint="/x"
    ) is True


def test_send_returns_false_on_http_error():
    assert notify_client._send(
        {"user_id": "1"}, client=_FakeClient(_response(500)), endpoint="/x"
    ) is False


def test_send_returns_false_when_unreachable():
    class _Unreachable:
        def post(self, endpoint: str, json=None):
            raise httpx.ConnectError("no route", request=httpx.Request("POST", "http://x"))

    assert notify_client._send(
        {"user_id": "1"}, client=_Unreachable(), endpoint="/x"
    ) is False
