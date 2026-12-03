from fastapi.testclient import TestClient


def _fund_pool(client, auth_headers, amount, suffix):
    client.post(
        "/api/v1/wallet/topup",
        json={"amount": amount, "idempotency_key": f"int-topup-{suffix}"},
        headers=auth_headers,
    )
    client.post(
        "/api/v1/pool/contribute",
        json={"amount": amount, "idempotency_key": f"int-contrib-{suffix}"},
        headers=auth_headers,
    )


def test_disburse_loan(client: TestClient, auth_headers):
    _fund_pool(client, auth_headers, 5000, "disburse")
    response = client.post(
        "/internal/v1/disburse",
        json={
            "user_id": 1,
            "amount_minor": 5000,
            "loan_id": "00000000-0000-0000-0000-00000000a001",
            "idempotency_key": "disburse-001",
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["amount_minor"] == 5000


def test_repayment(client: TestClient, auth_headers):
    _fund_pool(client, auth_headers, 5000, "repay")
    # Disburse first to create active principal
    client.post(
        "/internal/v1/disburse",
        json={
            "user_id": 1,
            "amount_minor": 5000,
            "loan_id": "00000000-0000-0000-0000-00000000a002",
            "idempotency_key": "repay-disburse-001",
        },
    )
    # Then repay
    response = client.post(
        "/internal/v1/repayment",
        json={
            "user_id": 1,
            "amount_minor": 1000,
            "principal_minor": 800,
            "loan_id": "00000000-0000-0000-0000-00000000a002",
            "idempotency_key": "repay-002",
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["amount_minor"] == 1000
    assert data["principal_minor"] == 800
    assert data["interest_minor"] == 200
