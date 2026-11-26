from fastapi.testclient import TestClient


def _create_queued_withdrawal(client, auth_headers, suffix=""):
    client.post(
        "/api/v1/wallet/topup",
        json={"amount": 5000, "idempotency_key": f"adm-topup-{suffix}"},
        headers=auth_headers,
    )
    client.post(
        "/api/v1/pool/contribute",
        json={"amount": 2000, "idempotency_key": f"adm-contrib-{suffix}"},
        headers=auth_headers,
    )
    client.post(
        "/internal/v1/disburse",
        json={
            "user_id": 1,
            "amount_minor": 1500,
            "loan_id": "00000000-0000-0000-0000-0000000000ad",
            "idempotency_key": f"adm-disburse-{suffix}",
        },
    )
    client.post(
        "/api/v1/pool/withdrawal",
        json={"amount": 2000, "idempotency_key": f"adm-wd-{suffix}"},
        headers=auth_headers,
    )


def test_settle_queued_withdrawals(client: TestClient, auth_headers, admin_headers):
    _create_queued_withdrawal(client, auth_headers, "settle")
    response = client.post("/api/v1/admin/settle", headers=admin_headers)
    assert response.status_code == 200
    data = response.json()
    assert "status" in data


def test_get_queued_withdrawals(client: TestClient, auth_headers, admin_headers):
    _create_queued_withdrawal(client, auth_headers, "list")
    response = client.get(
        "/api/v1/admin/withdrawals/queued", headers=admin_headers
    )
    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) >= 1
