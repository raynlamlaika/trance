from fastapi.testclient import TestClient
import pytest


def _topup(client, headers, amount, key):
    return client.post(
        "/m2/api/v1/wallet/topup",
        json={"amount": amount, "idempotency_key": key},
        headers=headers,
    )


def test_pool_summary(client: TestClient, contributor_headers):
    response = client.get("/m2/api/v1/pool", headers=contributor_headers)
    assert response.status_code == 200
    data = response.json()
    assert "available_cash_minor" in data
    assert "active_principal_minor" in data


def test_contribute(client: TestClient, contributor_headers):
    _topup(client, contributor_headers, 5000, "contrib-topup-001")
    response = client.post(
        "/m2/api/v1/pool/contribute",
        json={"amount": 1000, "idempotency_key": "contrib-001"},
        headers=contributor_headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert data["amount_minor"] == 1000
    assert data["status"] == "ACTIVE"


def test_contribute_minimum_amount(client: TestClient, contributor_headers):
    _topup(client, contributor_headers, 5000, "contrib-topup-002")
    response = client.post(
        "/m2/api/v1/pool/contribute",
        json={"amount": 0.5, "idempotency_key": "contrib-002"},
        headers=contributor_headers,
    )
    assert response.status_code == 422


def test_withdraw_queued(client: TestClient, contributor_headers):
    # Fund wallet and contribute so the user has an active contribution balance
    _topup(client, contributor_headers, 5000, "wd-topup-001")
    client.post(
        "/m2/api/v1/pool/contribute",
        json={"amount": 2000, "idempotency_key": "wd-contrib-001"},
        headers=contributor_headers,
    )
    # Disburse a loan to drain pool cash below the withdrawal amount
    client.post(
        "/internal/v1/disburse",
        json={
            "user_id": 1,
            "amount_minor": 1500,
            "loan_id": "00000000-0000-0000-0000-000000000001",
            "idempotency_key": "wd-disburse-001",
        },
        headers=contributor_headers,
    )
    # Withdraw more than available pool cash → QUEUED
    response = client.post(
        "/m2/api/v1/pool/withdrawal",
        json={"amount": 2000, "idempotency_key": "wd-002"},
        headers=contributor_headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert data["status"] == "QUEUED"


def test_get_contributions(client: TestClient, contributor_headers):
    _topup(client, contributor_headers, 5000, "gh-topup-001")
    client.post(
        "/m2/api/v1/pool/contribute",
        json={"amount": 1000, "idempotency_key": "gh-contrib-001"},
        headers=contributor_headers,
    )
    response = client.get(
        "/m2/api/v1/pool/contribute",
        headers=contributor_headers,
    )
    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) >= 1


def test_contribute_rolls_back_when_role_update_fails(
    client: TestClient, contributor_headers, monkeypatch
):
    from app.services.pool import operations

    def _fail(user_id):
        raise RuntimeError("auth service unavailable")

    monkeypatch.setattr(operations, "send_add_contribution_role", _fail)

    _topup(client, contributor_headers, 5000, "role-fail-topup-001")
    response = client.post(
        "/m2/api/v1/pool/contribute",
        json={"amount": 1000, "idempotency_key": "role-fail-contrib-001"},
        headers=contributor_headers,
    )
    assert response.status_code == 500
    assert response.json()["detail"] == "Contribution failed, try later"

    summary = client.get("/m2/api/v1/pool", headers=contributor_headers).json()
    assert summary["available_cash_minor"] == 0

    contributions = client.get("/m2/api/v1/pool/contribute", headers=contributor_headers).json()
    assert contributions == []

    wallet = client.get("/m2/api/v1/wallet", headers=contributor_headers).json()
    assert wallet["balance_minor"] == 5000
    assert wallet["contribution_active"] == 0


@pytest.mark.parametrize(
    "amount",
    [10.5, 10.999, "10.50", True, "NaN", "Infinity", "abc", 0, -5],
)
def test_contribute_rejects_non_whole_amounts(client, contributor_headers, amount):
    response = client.post(
        "/m2/api/v1/pool/contribute",
        json={"amount": amount, "idempotency_key": "contrib-reject"},
        headers=contributor_headers,
    )
    assert response.status_code == 422


def test_contribute_accepts_whole_amount_string(client, contributor_headers):
    _topup(client, contributor_headers, 5000, "contrib-topup-whole")
    response = client.post(
        "/m2/api/v1/pool/contribute",
        json={"amount": "10", "idempotency_key": "contrib-whole"},
        headers=contributor_headers,
    )
    assert response.status_code == 201
    assert response.json()["amount_minor"] == 10


@pytest.mark.parametrize("amount", [10.5, 10.999, "10.50"])
def test_withdraw_rejects_fractional_amounts(client, contributor_headers, amount):
    response = client.post(
        "/m2/api/v1/pool/withdrawal",
        json={"amount": amount, "idempotency_key": "wd-reject"},
        headers=contributor_headers,
    )
    assert response.status_code == 422
