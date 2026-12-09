import pytest
from fastapi import HTTPException

from app.models import (
    Contribution,
    Pool,
    PoolTransaction,
    Wallet,
    WalletStatus,
    WalletTransaction,
    Withdrawal,
    WithdrawalStatus,
)
from app.services import auth_client
from app.services.queue.settlement import _process_queued_withdrawals


def _add_wallet(db_session, user_id=1, **overrides):
    wallet = Wallet(user_id=user_id, username="testuser", balance_minor=1_000_000)
    for key, value in overrides.items():
        setattr(wallet, key, value)
    db_session.add(wallet)
    db_session.commit()
    return wallet


@pytest.mark.parametrize("status", [WalletStatus.FROZEN, WalletStatus.DELETED])
def test_topup_blocked_for_inactive_wallet(
    client, auth_headers, db_session, status
):
    _add_wallet(db_session, status=status, balance_minor=0)

    response = client.post(
        "/m2/api/v1/wallet/topup",
        json={"amount": 1000, "idempotency_key": f"topup-{status.value}"},
        headers=auth_headers,
    )

    assert response.status_code == 409
    expected = "deleted" if status == WalletStatus.DELETED else "frozen"
    assert expected in response.json()["detail"].lower()


@pytest.mark.parametrize("status", [WalletStatus.FROZEN, WalletStatus.DELETED])
def test_contribute_blocked_for_inactive_wallet(
    client, auth_headers, db_session, status
):
    _add_wallet(db_session, status=status)

    response = client.post(
        "/m2/api/v1/pool/contribute",
        json={"amount": 1000, "idempotency_key": f"contrib-{status.value}"},
        headers=auth_headers,
    )

    assert response.status_code == 409


@pytest.mark.parametrize("status", [WalletStatus.FROZEN, WalletStatus.DELETED])
def test_withdrawal_blocked_for_inactive_wallet(
    client, auth_headers, db_session, status
):
    _add_wallet(db_session, status=status, contribution_active=200_000)

    response = client.post(
        "/m2/api/v1/pool/withdrawal",
        json={"amount": 1000, "idempotency_key": f"withdraw-{status.value}"},
        headers=auth_headers,
    )

    assert response.status_code == 409


@pytest.mark.parametrize("status", [WalletStatus.FROZEN, WalletStatus.DELETED])
def test_transfer_blocked_for_inactive_sender(
    client, contributor_headers, db_session, status
):
    _add_wallet(db_session, user_id=1, status=status)
    _add_wallet(db_session, user_id=2, username="otheruser", balance_minor=0)

    response = client.post(
        "/m2/api/v1/wallet/transfer",
        json={
            "to_user_id": 2,
            "amount": 1000,
            "idempotency_key": f"transfer-out-{status.value}",
        },
        headers=contributor_headers,
    )

    assert response.status_code == 409


@pytest.mark.parametrize("status", [WalletStatus.FROZEN, WalletStatus.DELETED])
def test_transfer_blocked_for_inactive_receiver(
    client, contributor_headers, db_session, status
):
    _add_wallet(db_session, user_id=1)
    _add_wallet(
        db_session,
        user_id=2,
        username="otheruser",
        balance_minor=0,
        status=status,
    )

    response = client.post(
        "/m2/api/v1/wallet/transfer",
        json={
            "to_user_id": 2,
            "amount": 1000,
            "idempotency_key": f"transfer-in-{status.value}",
        },
        headers=contributor_headers,
    )

    assert response.status_code == 409


@pytest.mark.parametrize("status", [WalletStatus.FROZEN, WalletStatus.DELETED])
def test_disburse_blocked_for_inactive_wallet(client, db_session, status):
    _add_wallet(db_session, status=status)
    pool = db_session.get(Pool, 1)
    pool.available_cash_minor = 100_000
    db_session.commit()

    response = client.post(
        "/internal/v1/disburse",
        json={
            "user_id": 1,
            "amount_minor": 1000,
            "idempotency_key": f"disburse-{status.value}",
        },
    )

    assert response.status_code == 409


@pytest.mark.parametrize("status", [WalletStatus.FROZEN, WalletStatus.DELETED])
def test_repayment_blocked_for_inactive_wallet(client, db_session, status):
    _add_wallet(db_session, status=status)
    pool = db_session.get(Pool, 1)
    pool.active_principal_minor = 100_000
    db_session.commit()

    response = client.post(
        "/internal/v1/repayment",
        json={
            "user_id": 1,
            "amount_minor": 1000,
            "principal_minor": 1000,
            "idempotency_key": f"repay-{status.value}",
        },
    )

    assert response.status_code == 409


def test_transfer_records_both_usernames(client, contributor_headers, db_session):
    _add_wallet(db_session, user_id=1)

    response = client.post(
        "/m2/api/v1/wallet/transfer",
        json={
            "to_user_id": 2,
            "amount": 1000,
            "idempotency_key": "transfer-usernames",
        },
        headers=contributor_headers,
    )

    assert response.status_code == 201

    db_session.expire_all()
    transactions = db_session.query(WalletTransaction).all()
    by_type = {tx.type: tx for tx in transactions}
    assert by_type["TRANSFER_OUT"].username == "testuser"
    assert by_type["TRANSFER_IN"].username == "otheruser"


def test_topup_fills_wallet_username_from_jwt(client, auth_headers, db_session):
    _add_wallet(db_session, username=None, balance_minor=0)

    response = client.post(
        "/m2/api/v1/wallet/topup",
        json={"amount": 1000, "idempotency_key": "topup-username"},
        headers=auth_headers,
    )

    assert response.status_code == 201
    db_session.expire_all()
    wallet = db_session.get(Wallet, 1)
    transaction = db_session.query(WalletTransaction).one()
    assert wallet.username == "testuser"
    assert transaction.username == "testuser"


def test_contribute_records_wallet_username(client, auth_headers, db_session):
    _add_wallet(db_session, username=None)

    response = client.post(
        "/m2/api/v1/pool/contribute",
        json={"amount": 1000, "idempotency_key": "contrib-username"},
        headers=auth_headers,
    )

    assert response.status_code == 201
    db_session.expire_all()
    wallet = db_session.get(Wallet, 1)
    assert wallet.username == "testuser"
    assert db_session.query(Contribution).one().username == "testuser"
    assert db_session.query(PoolTransaction).one().username == "testuser"
    assert db_session.query(WalletTransaction).one().username == "testuser"


def test_withdrawal_records_wallet_username(client, auth_headers, db_session):
    _add_wallet(db_session, username=None, contribution_active=200_000)
    pool = db_session.get(Pool, 1)
    pool.available_cash_minor = 100_000
    db_session.commit()

    response = client.post(
        "/m2/api/v1/pool/withdrawal",
        json={"amount": 1000, "idempotency_key": "withdraw-username"},
        headers=auth_headers,
    )

    assert response.status_code == 201
    db_session.expire_all()
    wallet = db_session.get(Wallet, 1)
    assert wallet.username == "testuser"
    assert db_session.query(Withdrawal).one().username == "testuser"
    assert db_session.query(PoolTransaction).one().username == "testuser"
    assert db_session.query(WalletTransaction).one().username == "testuser"


def test_disburse_records_wallet_username(client, db_session):
    _add_wallet(db_session, username=None)
    pool = db_session.get(Pool, 1)
    pool.available_cash_minor = 100_000
    db_session.commit()

    response = client.post(
        "/internal/v1/disburse",
        json={
            "user_id": 1,
            "amount_minor": 1000,
            "idempotency_key": "disburse-username",
        },
    )

    assert response.status_code == 200
    db_session.expire_all()
    wallet = db_session.get(Wallet, 1)
    assert wallet.username == "testuser"
    assert db_session.query(PoolTransaction).one().username == "testuser"
    assert db_session.query(WalletTransaction).one().username == "testuser"


def test_repayment_records_wallet_username(client, db_session):
    _add_wallet(db_session, username=None)
    pool = db_session.get(Pool, 1)
    pool.active_principal_minor = 100_000
    db_session.commit()

    response = client.post(
        "/internal/v1/repayment",
        json={
            "user_id": 1,
            "amount_minor": 1000,
            "principal_minor": 1000,
            "idempotency_key": "repay-username",
        },
    )

    assert response.status_code == 200
    db_session.expire_all()
    wallet = db_session.get(Wallet, 1)
    assert wallet.username == "testuser"
    assert db_session.query(PoolTransaction).one().username == "testuser"
    assert db_session.query(WalletTransaction).one().username == "testuser"


def test_settlement_records_wallet_username(db_session):
    _add_wallet(
        db_session,
        username=None,
        contribution_active=200_000,
        total_withdrawal_queued=1000,
    )
    db_session.add(
        Withdrawal(
            user_id=1,
            username="testuser",
            amount_minor=1000,
            status=WithdrawalStatus.QUEUED,
        )
    )
    pool = db_session.get(Pool, 1)
    pool.available_cash_minor = 100_000
    db_session.commit()

    _process_queued_withdrawals(db_session)

    db_session.expire_all()
    wallet = db_session.get(Wallet, 1)
    assert wallet.username == "testuser"
    assert db_session.query(PoolTransaction).one().username == "testuser"
    assert db_session.query(WalletTransaction).one().username == "testuser"


def test_transfer_fails_closed_when_auth_reports_deleted(
    client, contributor_headers, db_session, monkeypatch
):
    _add_wallet(db_session, user_id=1)

    def _deleted(user_id):
        raise HTTPException(409, "Account is deleted")

    monkeypatch.setattr(auth_client, "fetch_user_identity", _deleted)

    response = client.post(
        "/m2/api/v1/wallet/transfer",
        json={
            "to_user_id": 2,
            "amount": 1000,
            "idempotency_key": "transfer-deleted-auth",
        },
        headers=contributor_headers,
    )

    assert response.status_code == 409


class _Response:
    def __init__(self, status_code, payload=None):
        self.status_code = status_code
        self._payload = payload or {}
        self.text = str(self._payload)

    def json(self):
        return self._payload


def test_auth_client_maps_not_found(monkeypatch):
    monkeypatch.setattr(
        auth_client._client, "get", lambda path: _Response(404)
    )

    with pytest.raises(HTTPException) as exc:
        auth_client.fetch_user_identity(1)

    assert exc.value.status_code == 404


def test_auth_client_maps_deleted(monkeypatch):
    monkeypatch.setattr(
        auth_client._client,
        "get",
        lambda path: _Response(
            200, {"user_id": 1, "username": "MicroLendUser_1", "status": "deleted"}
        ),
    )

    with pytest.raises(HTTPException) as exc:
        auth_client.fetch_user_identity(1)

    assert exc.value.status_code == 409


def test_auth_client_maps_network_failure(monkeypatch):
    import httpx

    def _fail(path):
        raise httpx.RequestError("auth down")

    monkeypatch.setattr(auth_client._client, "get", _fail)

    with pytest.raises(HTTPException) as exc:
        auth_client.fetch_user_identity(1)

    assert exc.value.status_code == 503
