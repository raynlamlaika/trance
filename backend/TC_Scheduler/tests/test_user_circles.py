import jwt
from fastapi.testclient import TestClient

from app.config import settings
from app.models.user import CircleMember, User, UserStatus


def _token(user_id: int, token_type: str = "access") -> str:
    payload = {
        "id": user_id,
        "username": f"user_{user_id}",
        "email": f"user_{user_id}@example.test",
        "role": "contributor",
        "tokenType": token_type,
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGO)


def _auth(user_id: int, token_type: str = "access") -> dict:
    return {"Authorization": f"Bearer {_token(user_id, token_type)}"}


def _create_circle(client: TestClient, circle_id: int, member_ids: list[int]) -> None:
    data = [{str(member_id): f"user_{member_id}"} for member_id in member_ids]
    response = client.post(
        "/internal/v1/circles",
        json={
            "circle_id": circle_id,
            "name": f"Circle {circle_id}",
            "data": data,
            "cycle_time": 30,
            "amount": 100,
            "idempotency_key": f"circle-{circle_id}",
        },
    )
    assert response.status_code == 201


def test_requires_token(client: TestClient):
    assert client.get("/api/v1/circles/me").status_code == 401


def test_rejects_invalid_token(client: TestClient):
    response = client.get(
        "/api/v1/circles/me",
        headers={"Authorization": "Bearer not-a-real-token"},
    )
    assert response.status_code == 401


def test_rejects_refresh_token(client: TestClient):
    response = client.get("/api/v1/circles/me", headers=_auth(1, "refresh"))
    assert response.status_code == 401


def test_accepts_access_token_cookie(client: TestClient):
    _create_circle(client, 601, [1, 2])
    client.cookies.set("accessToken", _token(1))

    response = client.get("/api/v1/circles/me")

    assert response.status_code == 200
    assert 601 in [circle["id"] for circle in response.json()]


def test_rejects_refresh_token_cookie(client: TestClient):
    client.cookies.set("accessToken", _token(1, "refresh"))

    assert client.get("/api/v1/circles/me").status_code == 401


def test_lists_only_circles_the_user_belongs_to(client: TestClient):
    _create_circle(client, 101, [1, 2, 3])
    _create_circle(client, 102, [4, 5])

    response = client.get("/api/v1/circles/me", headers=_auth(2))

    assert response.status_code == 200
    circle_ids = [circle["id"] for circle in response.json()]
    assert 101 in circle_ids
    assert 102 not in circle_ids

    circle = next(c for c in response.json() if c["id"] == 101)
    assert circle["name"] == "Circle 101"
    assert circle["current_turn_name"] == "user_2"


def test_get_circle_requires_membership(client: TestClient):
    _create_circle(client, 201, [1, 2])

    member = client.get("/api/v1/circles/201", headers=_auth(1))
    stranger = client.get("/api/v1/circles/201", headers=_auth(9))

    assert member.status_code == 200
    assert member.json()["member_ids"] == [1, 2]
    assert stranger.status_code == 404


def test_get_unknown_circle_returns_404(client: TestClient):
    assert client.get("/api/v1/circles/999", headers=_auth(1)).status_code == 404


def test_creating_circle_indexes_users_and_membership(client: TestClient, db_session):
    _create_circle(client, 301, [1, 2, 3])

    user = db_session.get(User, 1)
    assert user is not None
    assert user.status == UserStatus.ACTIVE
    assert user.user_name == "user_1"

    memberships = (
        db_session.query(CircleMember).filter(CircleMember.circle_id == 301).all()
    )
    assert sorted(row.user_id for row in memberships) == [1, 2, 3]


def test_deleting_user_hides_circles_and_anonymises_name(client: TestClient):
    _create_circle(client, 401, [1, 2])

    response = client.post("/internal/v1/users/1/delete")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == UserStatus.DELETED
    assert body["user_name"] == "<deleted account>"

    # The deleted user can no longer list or open their circles.
    assert client.get("/api/v1/circles/me", headers=_auth(1)).json() == []
    assert client.get("/api/v1/circles/401", headers=_auth(1)).status_code == 404

    # The other member still sees the circle with the anonymised name.
    other = client.get("/api/v1/circles/401", headers=_auth(2))
    assert other.status_code == 200
    assert "<deleted account>" in other.json()["member_usernames"]


def test_delete_user_is_idempotent(client: TestClient):
    _create_circle(client, 501, [7, 8])

    first = client.post("/internal/v1/users/7/delete")
    second = client.post("/internal/v1/users/7/delete")

    assert first.status_code == 200
    assert second.status_code == 200
    assert second.json()["status"] == UserStatus.DELETED


def test_delete_unknown_user_returns_404(client: TestClient):
    assert client.post("/internal/v1/users/999/delete").status_code == 404
