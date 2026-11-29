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


def test_transfer_wallet_success(client: TestClient, auth_headers, user2_headers):
    client.post(
        "/api/v1/wallet/topup",
        json={"amount": 5000, "idempotency_key": "transfer-topup-001"},
        headers=auth_headers,
    )

    response = client.post(
        "/api/v1/wallet/transfer",
        json={"to_user_id": 2, "amount": 1000, "idempotency_key": "transfer-001"},
        headers=auth_headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert data["from_user_id"] == 1
    assert data["to_user_id"] == 2
    assert data["amount_minor"] == 1000
    assert data["balance_minor"] == 4000

    recipient = client.get("/api/v1/wallet", headers=user2_headers)
    assert recipient.status_code == 200
    assert recipient.json()["balance_minor"] == 1000

    sender_tx = client.get("/api/v1/wallet/transactions", headers=auth_headers).json()
    assert "TRANSFER_OUT" in [tx["type"] for tx in sender_tx]

    recipient_tx = client.get("/api/v1/wallet/transactions", headers=user2_headers).json()
    assert "TRANSFER_IN" in [tx["type"] for tx in recipient_tx]


def test_transfer_insufficient_balance(client: TestClient, auth_headers):
    client.post(
        "/api/v1/wallet/topup",
        json={"amount": 500, "idempotency_key": "transfer-topup-002"},
        headers=auth_headers,
    )

    response = client.post(
        "/api/v1/wallet/transfer",
        json={"to_user_id": 2, "amount": 1000, "idempotency_key": "transfer-002"},
        headers=auth_headers,
    )
    assert response.status_code == 409


def test_transfer_to_self(client: TestClient, auth_headers):
    client.post(
        "/api/v1/wallet/topup",
        json={"amount": 5000, "idempotency_key": "transfer-topup-003"},
        headers=auth_headers,
    )

    response = client.post(
        "/api/v1/wallet/transfer",
        json={"to_user_id": 1, "amount": 1000, "idempotency_key": "transfer-003"},
        headers=auth_headers,
    )
    assert response.status_code == 409


def test_transfer_duplicate_idempotency_key(client: TestClient, auth_headers):
    client.post(
        "/api/v1/wallet/topup",
        json={"amount": 5000, "idempotency_key": "transfer-topup-004"},
        headers=auth_headers,
    )

    first = client.post(
        "/api/v1/wallet/transfer",
        json={"to_user_id": 2, "amount": 1000, "idempotency_key": "transfer-004"},
        headers=auth_headers,
    )
    assert first.status_code == 201

    duplicate = client.post(
        "/api/v1/wallet/transfer",
        json={"to_user_id": 2, "amount": 1000, "idempotency_key": "transfer-004"},
        headers=auth_headers,
    )
    assert duplicate.status_code == 409


def test_transfer_frozen_sender(client: TestClient, auth_headers, db_session):
    from app.models import Wallet

    client.post(
        "/api/v1/wallet/topup",
        json={"amount": 5000, "idempotency_key": "transfer-topup-005"},
        headers=auth_headers,
    )
    sender = db_session.get(Wallet, 1)
    sender.status = "FROZEN"
    db_session.commit()

    response = client.post(
        "/api/v1/wallet/transfer",
        json={"to_user_id": 2, "amount": 1000, "idempotency_key": "transfer-005"},
        headers=auth_headers,
    )
    assert response.status_code == 409


def test_transfer_frozen_recipient(client: TestClient, auth_headers, user2_headers, db_session):
    from app.models import Wallet

    client.post(
        "/api/v1/wallet/topup",
        json={"amount": 5000, "idempotency_key": "transfer-topup-006"},
        headers=auth_headers,
    )
    client.post(
        "/api/v1/wallet/topup",
        json={"amount": 100, "idempotency_key": "transfer-topup-006b"},
        headers=user2_headers,
    )
    recipient = db_session.get(Wallet, 2)
    recipient.status = "FROZEN"
    db_session.commit()

    response = client.post(
        "/api/v1/wallet/transfer",
        json={"to_user_id": 2, "amount": 1000, "idempotency_key": "transfer-006"},
        headers=auth_headers,
    )
    assert response.status_code == 409


def test_transfer_amount_below_minimum(client: TestClient, auth_headers):
    client.post(
        "/api/v1/wallet/topup",
        json={"amount": 5000, "idempotency_key": "transfer-topup-007"},
        headers=auth_headers,
    )

    response = client.post(
        "/api/v1/wallet/transfer",
        json={"to_user_id": 2, "amount": 0.5, "idempotency_key": "transfer-007"},
        headers=auth_headers,
    )
    assert response.status_code == 422
