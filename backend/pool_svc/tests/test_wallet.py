from fastapi.testclient import TestClient


def test_topup_wallet(client: TestClient, auth_headers):
    response = client.post(
        "/api/v1/wallet/topup",
        json={"amount": 5000, "idempotency_key": "topup-001"},
        headers=auth_headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert data["balance_minor"] == 5000


def test_get_wallet_balance(client: TestClient, auth_headers):
    client.post(
        "/api/v1/wallet/topup",
        json={"amount": 3000, "idempotency_key": "topup-002"},
        headers=auth_headers,
    )
    response = client.get("/api/v1/wallet", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["balance_minor"] == 3000


def test_get_wallet_transactions(client: TestClient, auth_headers):
    client.post(
        "/api/v1/wallet/topup",
        json={"amount": 2000, "idempotency_key": "topup-003"},
        headers=auth_headers,
    )
    response = client.get("/api/v1/wallet/transactions", headers=auth_headers)
    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) >= 1
