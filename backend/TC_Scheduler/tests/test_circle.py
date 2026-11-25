from fastapi.testclient import TestClient


def _create(client, circle_id, members=3, cycle_time=30, amount=100, key=None):
    data = [{str(i + 1): f"user_{i + 1}"} for i in range(members)]
    return client.post(
        "/internal/v1/circles",
        json={
            "circle_id": circle_id,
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
