from fastapi.testclient import TestClient

from app.services.circle.operations import gen_idempotency_key
from app.services.circle.payloads import _collector_payload, _payer_payload


def _create(client, circle_id, members=3, cycle_time=30, amount=100, key=None, name=None, rounds=1):
    data = [{str(i + 1): f"user_{i + 1}"} for i in range(members)]
    return client.post(
        "/internal/v1/circles",
        json={
            "circle_id": circle_id,
            "name": name or f"Circle {circle_id}",
            "creator_id": 1,
            "creator_name": "user_1",
            "data": data,
            "cycle_time": cycle_time,
            "rounds": rounds,
            "amount": amount,
            "idempotency_key": key or f"circle-{circle_id}",
        },
    )


def test_create_circle(client: TestClient):
    response = _create(client, 1)
    assert response.status_code == 201
    data = response.json()
    assert data["id"] == 1
    assert data["status"] == "active"
    # Turn 0 runs immediately on creation
    assert data["current_turn"] == 1
    assert data["current_round"] == 1


def test_create_returns_creator_and_rounds(client: TestClient):
    response = _create(client, 70, rounds=3)
    assert response.status_code == 201
    body = response.json()
    assert body["creator_id"] == 1
    assert body["creator_name"] == "user_1"
    assert body["rounds"] == 3
    assert body["current_round"] == 1


def test_rounds_repeat_rotation_until_complete(client: TestClient):
    _create(client, 71, members=2, rounds=2)

    body = client.get("/internal/v1/circles/71").json()
    assert body["current_round"] == 1
    assert body["current_turn"] == 1
    assert body["current_turn_name"] == "user_2"

    result = client.post("/internal/v1/circles/71/run").json()
    assert result["round"] == 1
    assert result["turn"] == 1
    assert result["completed"] is False
    body = client.get("/internal/v1/circles/71").json()
    assert body["current_round"] == 2
    assert body["current_turn"] == 0
    assert body["current_turn_name"] == "user_1"

    result = client.post("/internal/v1/circles/71/run").json()
    assert result["round"] == 2
    assert result["turn"] == 0
    assert result["completed"] is False
    body = client.get("/internal/v1/circles/71").json()
    assert body["current_round"] == 2
    assert body["current_turn"] == 1
    assert body["current_turn_name"] == "user_2"

    result = client.post("/internal/v1/circles/71/run").json()
    assert result["round"] == 2
    assert result["turn"] == 1
    assert result["completed"] is True
    body = client.get("/internal/v1/circles/71").json()
    assert body["status"] == "completed"
    assert body["current_round"] == 2
    assert body["current_turn"] == 2
    assert body["current_turn_name"] is None


def test_idempotency_key_is_stable_per_round_and_turn():
    at_ms = 1_700_000_000_000
    assert gen_idempotency_key(4, 1, 0, at_ms) == gen_idempotency_key(4, 1, 0, at_ms)
    assert gen_idempotency_key(4, 1, 0, at_ms) != gen_idempotency_key(4, 2, 0, at_ms)
    assert gen_idempotency_key(4, 1, 0, at_ms) != gen_idempotency_key(4, 1, 1, at_ms)


def test_circle_name_and_current_turn_member(client: TestClient):
    response = _create(client, 50, name="Alpha Savers")
    assert response.status_code == 201
    body = response.json()
    assert body["name"] == "Alpha Savers"
    # Turn 0 already ran, so the next collector is the second roster member.
    assert body["current_turn_name"] == "user_2"

    detail = client.get("/internal/v1/circles/50")
    assert detail.status_code == 200
    assert detail.json()["name"] == "Alpha Savers"
    assert detail.json()["current_turn_name"] == "user_2"


def test_duplicate_circle_returns_409(client: TestClient):
    assert _create(client, 42).status_code == 201
    response = _create(client, 42)
    assert response.status_code == 409
    assert response.json()["detail"] == "Circle has already been scheduled"


def _post(client, **overrides):
    payload = {
        "circle_id": 900,
        "name": "Valid Name",
        "creator_id": 1,
        "creator_name": "user_1",
        "data": [{"1": "user_1"}, {"2": "user_2"}],
        "cycle_time": 30,
        "rounds": 1,
        "amount": 100,
    }
    payload.update(overrides)
    return client.post("/internal/v1/circles", json=payload)


def test_rejects_too_few_members(client: TestClient):
    response = _post(client, data=[{"1": "user_1"}])
    assert response.status_code == 422
    assert "between 2 and 20" in response.json()["detail"]


def test_rejects_duplicate_members(client: TestClient):
    response = _post(client, data=[{"1": "user_1"}, {"1": "user_1"}])
    assert response.status_code == 422


def test_rejects_blank_circle_name(client: TestClient):
    response = _post(client, name="   ")
    assert response.status_code == 422


def test_rejects_non_numeric_user_id(client: TestClient):
    response = _post(client, data=[{"x": "user_1"}, {"2": "user_2"}])
    assert response.status_code == 422


def test_rejects_zero_rounds(client: TestClient):
    assert _post(client, rounds=0).status_code == 422


def test_notifications_include_round_info():
    payer = _payer_payload(1, 5, 100, 5, 2, rounds=4, round_number=2)
    collector = _collector_payload(2, 5, 100, 5, 3, rounds=4, round_number=2)

    assert payer["round"] == 2
    assert payer["rounds"] == 4
    assert "round 2/4" in payer["body"]
    assert collector["round"] == 2
    assert collector["rounds"] == 4
    assert "round 2/4" in collector["body"]


def test_rejects_legacy_members_payload(client: TestClient):
    response = client.post(
        "/internal/v1/circles",
        json={
            "circle_id": 901,
            "name": "Legacy",
            "creator_id": 1,
            "creator_name": "user_1",
            "data": {"members": ["user_1", "user_2"], "turn": 1},
            "cycle_time": 30,
            "rounds": 1,
            "amount": 100,
        },
    )
    assert response.status_code == 422


def test_list_circles(client: TestClient):
    _create(client, 2, members=2, cycle_time=7, amount=50)
    response = client.get("/internal/v1/circles")
    assert response.status_code == 200
    assert len(response.json()) >= 1


def test_get_circle(client: TestClient):
    _create(client, 3, members=2, cycle_time=7, amount=50)
    response = client.get("/internal/v1/circles/3")
    assert response.status_code == 200
    assert response.json()["id"] == 3


def test_get_circle_not_found(client: TestClient):
    response = client.get("/internal/v1/circles/999")
    assert response.status_code == 404


def test_run_turn(client: TestClient):
    _create(client, 4, members=3, cycle_time=30, amount=100)
    response = client.post("/internal/v1/circles/4/run")
    assert response.status_code == 200
    data = response.json()
    assert data["round"] == 1
    assert data["turn"] == 1
    assert data["collector_id"] in [1, 2, 3]


def test_circle_completes_after_all_turns(client: TestClient):
    # 2 members: turn 0 runs on create, one more turn completes the circle
    _create(client, 5, members=2, cycle_time=30, amount=100)
    response = client.post("/internal/v1/circles/5/run")
    assert response.status_code == 200
    assert response.json()["completed"] is True

    circle = client.get("/internal/v1/circles/5").json()
    assert circle["status"] == "completed"
    assert circle["current_round"] == 1
    assert circle["current_turn"] == 2


def test_resume_circle_not_found(client: TestClient):
    response = client.post("/internal/v1/circles/999/resume")
    assert response.status_code == 404


def test_run_due_circles(client: TestClient):
    response = client.post("/internal/v1/circles/run-due")
    assert response.status_code == 200
    data = response.json()
    assert "processed" in data
    assert "circles" in data
