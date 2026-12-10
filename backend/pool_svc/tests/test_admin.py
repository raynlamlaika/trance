from fastapi.testclient import TestClient

from app.models import Wallet, WalletStatus


def _create_queued_withdrawal(client, contributor_headers, suffix=""):
    client.post(
        "/m2/api/v1/wallet/topup",
        json={"amount": 5000, "idempotency_key": f"adm-topup-{suffix}"},
        headers=contributor_headers,
    )
    client.post(
        "/m2/api/v1/pool/contribute",
        json={"amount": 2000, "idempotency_key": f"adm-contrib-{suffix}"},
        headers=contributor_headers,
    )
    client.post(
        "/internal/v1/disburse",
        json={
            "user_id": 1,
            "amount_minor": 1500,
            "loan_id": "00000000-0000-0000-0000-0000000000ad",
            "idempotency_key": f"adm-disburse-{suffix}",
        },
        headers=contributor_headers,
    )
    client.post(
        "/m2/api/v1/pool/withdrawal",
        json={"amount": 2000, "idempotency_key": f"adm-wd-{suffix}"},
        headers=contributor_headers,
    )


def test_settle_queued_withdrawals(client: TestClient, contributor_headers, admin_headers):
    _create_queued_withdrawal(client, contributor_headers, "settle")
    response = client.post("/m2/api/v1/admin/settle", headers=admin_headers)
    assert response.status_code == 200
    data = response.json()
    assert "status" in data


def test_get_queued_withdrawals(client: TestClient, contributor_headers, admin_headers):
    _create_queued_withdrawal(client, contributor_headers, "list")
    response = client.get(
        "/m2/api/v1/admin/withdrawals/queued", headers=admin_headers
    )
    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) >= 1


def test_cannot_freeze_or_unfreeze_deleted_wallet(
    client: TestClient, admin_headers, db_session
):
    db_session.add(
        Wallet(
            user_id=1,
            username="MicroLendUser_1",
            status=WalletStatus.DELETED,
        )
    )
    db_session.commit()

    freeze = client.post(
        "/m2/api/v1/admin/wallets/1/freeze", headers=admin_headers
    )
    unfreeze = client.post(
        "/m2/api/v1/admin/wallets/1/unfreeze", headers=admin_headers
    )

    assert freeze.status_code == 409
    assert unfreeze.status_code == 409
