from datetime import datetime

import jwt
from fastapi.testclient import TestClient

from app.config import settings
from app.models.circle import Circle, CircleStatus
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
            "creator_id": 1,
            "creator_name": "user_1",
            "data": data,
            "cycle_time": 30,
            "rounds": 1,
            "amount": 100,
            "idempotency_key": f"circle-{circle_id}",
        },
    )
    assert response.status_code == 201


def _pause_circle(db_session, circle_id: int) -> None:
    circle = db_session.get(Circle, circle_id)
    assert circle is not None
    circle.status = CircleStatus.PAUSED
    circle.pause_reason = "Manual test pause"
    circle.paused_at = datetime.utcnow()
    db_session.commit()


def test_requires_token(client: TestClient):
    assert client.get("/m6/api/v1/circles/me").status_code == 401


def test_rejects_invalid_token(client: TestClient):
    response = client.get(
        "/m6/api/v1/circles/me",
        headers={"Authorization": "Bearer not-a-real-token"},
    )
    assert response.status_code == 401


def test_rejects_refresh_token(client: TestClient):
    response = client.get("/m6/api/v1/circles/me", headers=_auth(1, "refresh"))
    assert response.status_code == 401


def test_accepts_access_token_cookie(client: TestClient):
    _create_circle(client, 601, [1, 2])
    client.cookies.set("accessToken", _token(1))

    response = client.get("/m6/api/v1/circles/me")

    assert response.status_code == 200
    assert 601 in [circle["id"] for circle in response.json()]


def test_rejects_refresh_token_cookie(client: TestClient):
    client.cookies.set("accessToken", _token(1, "refresh"))

    assert client.get("/m6/api/v1/circles/me").status_code == 401


def test_lists_only_circles_the_user_belongs_to(client: TestClient):
    _create_circle(client, 101, [1, 2, 3])
    _create_circle(client, 102, [4, 5])

    response = client.get("/m6/api/v1/circles/me", headers=_auth(2))

    assert response.status_code == 200
    circle_ids = [circle["id"] for circle in response.json()]
    assert 101 in circle_ids
    assert 102 not in circle_ids

    circle = next(c for c in response.json() if c["id"] == 101)
    assert circle["name"] == "Circle 101"
    assert circle["current_turn_name"] == "user_2"


def test_get_circle_requires_membership(client: TestClient):
    _create_circle(client, 201, [1, 2])

    member = client.get("/m6/api/v1/circles/201", headers=_auth(1))
    stranger = client.get("/m6/api/v1/circles/201", headers=_auth(9))

    assert member.status_code == 200
    assert member.json()["member_ids"] == [1, 2]
    assert stranger.status_code == 404


def test_get_unknown_circle_returns_404(client: TestClient):
    assert client.get("/m6/api/v1/circles/999", headers=_auth(1)).status_code == 404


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


def test_deleting_user_hides_circles_and_anonymises_name(client: TestClient, db_session):
    _create_circle(client, 401, [1, 2])

    response = client.post("/internal/v1/users/1/delete")

    assert response.status_code == 204

    db_session.expire_all()
    user = db_session.get(User, 1)
    assert user.status == UserStatus.DELETED
    assert user.user_name == "MicroLendUser_1"

    # The deleted user can no longer list or open their circles.
    assert client.get("/m6/api/v1/circles/me", headers=_auth(1)).json() == []
    assert client.get("/m6/api/v1/circles/401", headers=_auth(1)).status_code == 404

    # The other member still sees the circle with the anonymised name.
    other = client.get("/m6/api/v1/circles/401", headers=_auth(2))
    assert other.status_code == 200
    assert "MicroLendUser_1" in other.json()["member_usernames"]


def test_delete_user_is_idempotent(client: TestClient, db_session):
    _create_circle(client, 501, [7, 8])

    first = client.post("/internal/v1/users/7/delete")
    second = client.post("/internal/v1/users/7/delete")

    assert first.status_code == 204
    assert second.status_code == 204

    db_session.expire_all()
    user = db_session.get(User, 7)
    assert user.status == UserStatus.DELETED


def test_delete_unknown_user_returns_204(client: TestClient):
    assert client.post("/internal/v1/users/999/delete").status_code == 204


def test_deleting_user_suspends_non_completed_circles(
    client: TestClient, db_session, monkeypatch
):
    captured: list[dict] = []
    monkeypatch.setattr(
        "app.services.circle.users.notify_users",
        lambda payloads: captured.extend(payloads),
    )

    _create_circle(client, 801, [1, 2])

    assert client.post("/internal/v1/users/1/delete").status_code == 204

    db_session.expire_all()
    circle = db_session.get(Circle, 801)
    assert circle.status == CircleStatus.SUSPENDED
    assert circle.suspended_at is not None
    assert circle.suspended_reason == "A member of this circle was deleted."
    assert circle.paused_at is None
    assert circle.pause_reason is None

    assert len(captured) == 1
    assert captured[0]["targetedUserId"] == "2"
    assert captured[0]["type"] == "CIRCLE_SUSPENDED"


def test_deleting_user_suspends_paused_circle(
    client: TestClient, db_session, monkeypatch
):
    monkeypatch.setattr(
        "app.services.circle.users.notify_users",
        lambda payloads: None,
    )

    _create_circle(client, 802, [1, 2])
    _pause_circle(db_session, 802)

    assert client.post("/internal/v1/users/1/delete").status_code == 204

    db_session.expire_all()
    circle = db_session.get(Circle, 802)
    assert circle.status == CircleStatus.SUSPENDED
    assert circle.pause_reason is None
    assert circle.suspended_reason == "A member of this circle was deleted."


def test_deleting_user_keeps_completed_circle_completed(
    client: TestClient, db_session, monkeypatch
):
    monkeypatch.setattr(
        "app.services.circle.users.notify_users",
        lambda payloads: None,
    )

    _create_circle(client, 803, [1, 2])
    completed = client.post("/internal/v1/circles/803/run")
    assert completed.status_code == 200
    assert completed.json()["completed"] is True
    db_session.expire_all()
    completed_at = db_session.get(Circle, 803).completed_at

    assert client.post("/internal/v1/users/1/delete").status_code == 204

    db_session.expire_all()
    circle = db_session.get(Circle, 803)
    assert circle.status == CircleStatus.COMPLETED
    assert circle.completed_at == completed_at
    assert circle.suspended_at is None
    assert circle.suspended_reason is None


def test_resume_suspended_circle_returns_409(client: TestClient, db_session, monkeypatch):
    monkeypatch.setattr(
        "app.services.circle.users.notify_users",
        lambda payloads: None,
    )

    _create_circle(client, 804, [1, 2])
    assert client.post("/internal/v1/users/1/delete").status_code == 204

    response = client.post("/m6/api/v1/circles/804/resume", headers=_auth(2))

    assert response.status_code == 409


def test_resume_requires_token(client: TestClient, db_session):
    _create_circle(client, 701, [1, 2])
    _pause_circle(db_session, 701)

    assert client.post("/m6/api/v1/circles/701/resume").status_code == 401


def test_resume_unknown_circle_returns_404(client: TestClient):
    response = client.post("/m6/api/v1/circles/999/resume", headers=_auth(1))

    assert response.status_code == 404


def test_resume_non_member_returns_404(client: TestClient, db_session):
    _create_circle(client, 702, [1, 2])
    _pause_circle(db_session, 702)

    response = client.post("/m6/api/v1/circles/702/resume", headers=_auth(9))

    assert response.status_code == 404
    db_session.expire_all()
    assert db_session.get(Circle, 702).status == CircleStatus.PAUSED


def test_resume_active_circle_returns_409(client: TestClient):
    _create_circle(client, 703, [1, 2])

    response = client.post("/m6/api/v1/circles/703/resume", headers=_auth(1))

    assert response.status_code == 409


def test_resume_completed_circle_returns_409(client: TestClient):
    _create_circle(client, 704, [1, 2])
    completed = client.post("/internal/v1/circles/704/run")
    assert completed.status_code == 200
    assert completed.json()["completed"] is True

    response = client.post("/m6/api/v1/circles/704/resume", headers=_auth(1))

    assert response.status_code == 409


def test_resume_paused_circle_as_member_succeeds(client: TestClient, db_session):
    _create_circle(client, 705, [1, 2, 3])
    _pause_circle(db_session, 705)
    db_session.expire_all()
    turn_before_resume = db_session.get(Circle, 705).current_turn

    response = client.post("/m6/api/v1/circles/705/resume", headers=_auth(2))

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "active"
    assert body["pause_reason"] is None
    assert body["current_turn"] == turn_before_resume

    db_session.expire_all()
    circle = db_session.get(Circle, 705)
    assert circle.status == CircleStatus.ACTIVE
    assert circle.paused_at is None
    assert circle.resumed_at is not None


def test_resume_deleted_member_returns_404(client: TestClient, db_session):
    _create_circle(client, 706, [1, 2])
    _pause_circle(db_session, 706)
    assert client.post("/internal/v1/users/1/delete").status_code == 204

    response = client.post("/m6/api/v1/circles/706/resume", headers=_auth(1))

    assert response.status_code == 404
