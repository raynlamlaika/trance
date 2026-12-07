from fastapi.testclient import TestClient


def _topup(client, headers, amount, key):
    return client.post(
        "/api/v1/wallet/topup",
        json={"amount": amount, "idempotency_key": key},
        headers=headers,
    )


def test_pool_summary(client: TestClient):
    response = client.get("/api/v1/pool")
    assert response.status_code == 200
    data = response.json()
    assert "available_cash_minor" in data
    assert "active_principal_minor" in data


def test_contribute(client: TestClient, auth_headers):
    _topup(client, auth_headers, 5000, "contrib-topup-001")
    response = client.post(
        "/api/v1/pool/contribute",
        json={"amount": 1000, "idempotency_key": "contrib-001"},
        headers=auth_headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert data["amount_minor"] == 1000
    assert data["status"] == "ACTIVE"


def test_contribute_minimum_amount(client: TestClient, auth_headers):
    _topup(client, auth_headers, 5000, "contrib-topup-002")
    response = client.post(
        "/api/v1/pool/contribute",
        json={"amount": 0.5, "idempotency_key": "contrib-002"},
        headers=auth_headers,
    )
    assert response.status_code == 422


def test_withdraw_queued(client: TestClient, auth_headers):
    # Fund wallet and contribute so the user has an active contribution balance
    _topup(client, auth_headers, 5000, "wd-topup-001")
    client.post(
        "/api/v1/pool/contribute",
        json={"amount": 2000, "idempotency_key": "wd-contrib-001"},
        headers=auth_headers,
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
    )
    # Withdraw more than available pool cash → QUEUED
    response = client.post(
        "/api/v1/pool/withdrawal",
        json={"amount": 2000, "idempotency_key": "wd-002"},
        headers=auth_headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert data["status"] == "QUEUED"


def test_get_contributions(client: TestClient, auth_headers):
    _topup(client, auth_headers, 5000, "gh-topup-001")
    client.post(
        "/api/v1/pool/contribute",
        json={"amount": 1000, "idempotency_key": "gh-contrib-001"},
        headers=auth_headers,
    )
    response = client.get(
        "/api/v1/pool/contribute",
        headers=auth_headers,
    )
    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) >= 1


def test_contribute_rolls_back_when_role_update_fails(
    client: TestClient, auth_headers, monkeypatch
):
    from app.services.pool import operations

    def _fail(user_id):
        raise RuntimeError("auth service unavailable")

    monkeypatch.setattr(operations, "send_add_contribution_role", _fail)

    _topup(client, auth_headers, 5000, "role-fail-topup-001")
    response = client.post(
        "/api/v1/pool/contribute",
        json={"amount": 1000, "idempotency_key": "role-fail-contrib-001"},
        headers=auth_headers,
    )
    assert response.status_code == 500
    assert response.json()["detail"] == "Contribution failed, try later"

    summary = client.get("/api/v1/pool", headers=auth_headers).json()
    assert summary["available_cash_minor"] == 0

    contributions = client.get("/api/v1/pool/contribute", headers=auth_headers).json()
    assert contributions == []

    wallet = client.get("/api/v1/wallet", headers=auth_headers).json()
    assert wallet["balance_minor"] == 5000
    assert wallet["contribution_active"] == 0


# def test_contribution_role_events(client: TestClient, auth_headers, monkeypatch):
#     from app.services.pool import operations

#     events = []
#     monkeypatch.setattr(
#         operations, "send_add_contribution_role",
#         lambda user_id: events.append(("add", user_id)),
#     )
#     monkeypatch.setattr(
#         operations, "send_delete_contribution_role",
#         lambda user_id: events.append(("delete", user_id)),
#     )

#     _topup(client, auth_headers, 5000, "role-topup-001")
#     first = client.post(
#         "/api/v1/pool/contribute",
#         json={"amount": 1000, "idempotency_key": "role-contrib-001"},
#         headers=auth_headers,
#     )
#     assert first.status_code == 201
#     assert events == [("add", 1)]

#     withdrawal = client.post(
#         "/api/v1/pool/withdrawal",
#         json={"amount": 1000, "idempotency_key": "role-withdraw-001"},
#         headers=auth_headers,
#     )
#     assert withdrawal.status_code == 201
#     assert events == [("add", 1), ("delete", 1)]
