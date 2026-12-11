from fastapi.testclient import TestClient

from app.models import (
    Wallet,
    WalletStatus,
    WalletTransaction,
    Withdrawal,
    WithdrawalStatus,
)


def _fund_pool(client, auth_headers, amount, suffix):
    client.post(
        "/m2/api/v1/wallet/topup",
        json={"amount": amount, "idempotency_key": f"int-topup-{suffix}"},
        headers=auth_headers,
    )
    client.post(
        "/m2/api/v1/pool/contribute",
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
        headers=auth_headers,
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
        headers=auth_headers,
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
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["amount_minor"] == 1000
    assert data["principal_minor"] == 800
    assert data["interest_minor"] == 200


def test_disburse_rejects_user_id_that_does_not_match_token(
    client: TestClient, auth_headers
):
    response = client.post(
        "/internal/v1/disburse",
        json={"user_id": 2, "amount_minor": 1000},
        headers=auth_headers,
    )

    assert response.status_code == 403


def test_delete_user_marks_wallet_deleted_and_anonymizes(client: TestClient, db_session):
    db_session.add(
        Wallet(
            user_id=1,
            username="testuser",
            balance_minor=5000,
            total_withdrawal_queued=1000,
        )
    )
    db_session.add(
        WalletTransaction(
            user_id=1,
            username="testuser",
            type="TOPUP",
            amount_minor=5000,
        )
    )
    db_session.add(
        Withdrawal(
            user_id=1,
            username="testuser",
            amount_minor=1000,
            status=WithdrawalStatus.QUEUED,
        )
    )
    db_session.commit()

    response = client.post("/internal/v1/users/1/delete")

    assert response.status_code == 204

    db_session.expire_all()
    wallet = db_session.get(Wallet, 1)
    assert wallet is not None
    assert wallet.username == "MicroLendUser_1"
    assert wallet.status == WalletStatus.DELETED
    assert wallet.total_withdrawal_queued == 0

    transactions = (
        db_session.query(WalletTransaction)
        .filter(WalletTransaction.user_id == 1)
        .all()
    )
    assert transactions
    assert all(tx.username == "MicroLendUser_1" for tx in transactions)

    withdrawals = (
        db_session.query(Withdrawal)
        .filter(Withdrawal.user_id == 1)
        .all()
    )
    assert withdrawals
    assert all(w.status == WithdrawalStatus.REJECTED for w in withdrawals)
    assert all(w.username == "MicroLendUser_1" for w in withdrawals)


def test_delete_user_is_idempotent(client: TestClient):
    assert client.post("/internal/v1/users/1/delete").status_code == 204
    assert client.post("/internal/v1/users/1/delete").status_code == 204


def test_delete_unknown_user_returns_204(client: TestClient):
    assert client.post("/internal/v1/users/999/delete").status_code == 204


def test_internal_amounts_still_accept_major_unit_strings():
    from app.schemas.transactions import DisburseRequest, RepaymentRequest
    from app.schemas.wallet import TransferRequest

    disburse = DisburseRequest(user_id=1, amount_minor="50.00")
    assert disburse.amount_minor == 5000

    repayment = RepaymentRequest(
        user_id=1,
        amount_minor="10.00",
        principal_minor="8.00",
    )
    assert repayment.amount_minor == 1000
    assert repayment.principal_minor == 800

    transfer = TransferRequest(
        from_user_id=[1],
        to_user_id=2,
        amount_minor="10.00",
    )
    assert transfer.amount_minor == 1000
