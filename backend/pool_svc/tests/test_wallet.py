from fastapi.testclient import TestClient
import pytest


def test_topup_wallet(client: TestClient, contributor_headers):
    response = client.post(
        "/m2/api/v1/wallet/topup",
        json={"amount": 5000, "idempotency_key": "topup-001"},
        headers=contributor_headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert data["balance_minor"] == 5000


def test_get_wallet_balance(client: TestClient, contributor_headers):
    client.post(
        "/m2/api/v1/wallet/topup",
        json={"amount": 3000, "idempotency_key": "topup-002"},
        headers=contributor_headers,
    )
    response = client.get("/m2/api/v1/wallet", headers=contributor_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["balance_minor"] == 3000


def test_get_wallet_transactions(client: TestClient, contributor_headers):
    client.post(
        "/m2/api/v1/wallet/topup",
        json={"amount": 2000, "idempotency_key": "topup-003"},
        headers=contributor_headers,
    )
    response = client.get("/m2/api/v1/wallet/transactions", headers=contributor_headers)
    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) >= 1


@pytest.mark.parametrize(
    "amount",
    [10.5, 10.999, "10.50", True, "NaN", "Infinity", "abc", 0, -5],
)
def test_topup_rejects_non_whole_amounts(client, contributor_headers, amount):
    response = client.post(
        "/m2/api/v1/wallet/topup",
        json={"amount": amount, "idempotency_key": "topup-reject"},
        headers=contributor_headers,
    )
    assert response.status_code == 422


def test_topup_accepts_whole_amount_string(client, contributor_headers):
    response = client.post(
        "/m2/api/v1/wallet/topup",
        json={"amount": "10", "idempotency_key": "topup-whole"},
        headers=contributor_headers,
    )
    assert response.status_code == 201
    assert response.json()["balance_minor"] == 10
