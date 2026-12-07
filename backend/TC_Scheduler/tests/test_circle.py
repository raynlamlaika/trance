from fastapi.testclient import TestClient


def _create(client, circle_id, members=3, cycle_time=30, amount=100, key=None, name=None):
    data = [{str(i + 1): f"user_{i + 1}"} for i in range(members)]
    return client.post(
        "/internal/v1/circles",
        json={
            "circle_id": circle_id,
            "name": name or f"Circle {circle_id}",
            "data": data,
            "cycle_time": cycle_time,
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
        "data": [{"1": "user_1"}, {"2": "user_2"}],
        "cycle_time": 30,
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


def test_rejects_legacy_members_payload(client: TestClient):
    response = client.post(
        "/internal/v1/circles",
        json={
            "circle_id": 901,
            "name": "Legacy",
            "data": {"members": ["user_1", "user_2"], "turn": 1},
            "cycle_time": 30,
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
    assert data["collector_id"] in [1, 2, 3]


def test_circle_completes_after_all_turns(client: TestClient):
    # 2 members: turn 0 runs on create, one more turn completes the circle
    _create(client, 5, members=2, cycle_time=30, amount=100)
    response = client.post("/internal/v1/circles/5/run")
    assert response.status_code == 200
    assert response.json()["completed"] is True

    circle = client.get("/internal/v1/circles/5").json()
    assert circle["status"] == "completed"


def test_resume_circle_not_found(client: TestClient):
    response = client.post("/internal/v1/circles/999/resume")
    assert response.status_code == 404


def test_run_due_circles(client: TestClient):
    response = client.post("/internal/v1/circles/run-due")
    assert response.status_code == 200
    data = response.json()
    assert "processed" in data
    assert "circles" in data
