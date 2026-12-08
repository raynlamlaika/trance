# Delete User Implementation — pool_svc and TC_Scheduler

Status: implementation guide. Scope: the two services that already own user data.
Auth orchestration and the other services are covered in
`delete-user-other-services.md`.

## 1. Contract

Every downstream service implements:

```http
POST /internal/v1/users/{id}/delete
X-Internal-Token: <INTERNAL_SERVICE_TOKEN>
```

Rules:

- Return `204 No Content` on success, always, even on repeated calls or when the
  service has no data for that user. This makes the endpoint idempotent and
  avoids the "404 means endpoint missing" ambiguity.
- Return `401` when the token is missing or invalid.
- Return `5xx` on real failures. The auth sweep will retry later.
- Keep financial ledger rows. Only anonymize display names and disable the user.

Both services only expose `expose:` in compose, so these endpoints are not
reachable from the host. They still must be blocked at nginx (see the other
document) and protected by the token.

## 2. pool_svc

### 2.1 Config

`backend/pool_svc/app/config.py`

```python
INTERNAL_SERVICE_TOKEN: str = os.environ.get("INTERNAL_SERVICE_TOKEN", "")
```

### 2.2 Token dependency

`backend/pool_svc/app/deps.py` already exists. Add this function:

```python
import secrets
from fastapi import Header, HTTPException


def require_internal_token(x_internal_token: str = Header(default="")) -> None:
    expected = settings.INTERNAL_SERVICE_TOKEN
    if not expected:
        raise HTTPException(500, "Internal service token is not configured")
    if not secrets.compare_digest(x_internal_token, expected):
        raise HTTPException(401, "Invalid internal token")
```

### 2.3 Anonymization service

`backend/pool_svc/app/services/wallet/user_deletion.py` (new file)

```python
from sqlalchemy import update
from sqlalchemy.orm import Session

from app.models import (
    Contribution,
    PoolTransaction,
    Wallet,
    WalletStatus,
    WalletTransaction,
    Withdrawal,
)


def anonymize_user(db: Session, user_id: int) -> bool:
    """Rename the user and freeze the wallet. Ledger rows are kept."""
    username = f"MicroLendUser_{user_id}"
    found = False

    wallet = db.get(Wallet, user_id)
    if wallet is not None:
        wallet.username = username
        wallet.status = WalletStatus.FROZEN
        found = True

    for model in (WalletTransaction, Contribution, Withdrawal, PoolTransaction):
        result = db.execute(
            update(model)
            .where(model.user_id == user_id)
            .values(username=username)
        )
        if result.rowcount:
            found = True

    db.commit()
    return found
```

Notes:

- `Wallet.user_id` is the primary key (`app/models/wallet.py`).
- `WalletStatus.FROZEN` already exists (`app/models/__init__.py`).
- Freezing the wallet is what blocks future money operations: `money.py` rejects
  non-`ACTIVE` wallets and `settlement.py` skips them.
- Do not call `ensure_wallets`; it would recreate a wallet for a deleted user.

### 2.4 Route

`backend/pool_svc/app/routers/internal.py`

```python
from fastapi import Response
from app.deps import require_internal_token
from app.services.wallet.user_deletion import anonymize_user


@router.post("/users/{user_id}/delete", status_code=204)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    _internal: None = Depends(require_internal_token),
):
    anonymize_user(db, user_id)
    return Response(status_code=204)
```

The router already has prefix `/internal/v1`, so the final path is
`/internal/v1/users/{user_id}/delete`.

### 2.5 Tests

`backend/pool_svc/tests/test_internal.py`

- Valid token returns `204` and freezes the wallet.
- Missing/invalid token returns `401`.
- Second call returns `204` (idempotent).
- Unknown user returns `204` (no data to clean).

## 3. TC_Scheduler

The delete endpoint already exists; only token protection and the anonymized
name change are needed.

### 3.1 Config

`backend/TC_Scheduler/app/config.py`

```python
INTERNAL_SERVICE_TOKEN: str = os.environ.get("INTERNAL_SERVICE_TOKEN", "")
```

### 3.2 Token dependency

`backend/TC_Scheduler/app/internal_auth.py` (new file)

```python
import secrets
from fastapi import Header, HTTPException

from app.config import settings


def require_internal_token(x_internal_token: str = Header(default="")) -> None:
    expected = settings.INTERNAL_SERVICE_TOKEN
    if not expected:
        raise HTTPException(500, "Internal service token is not configured")
    if not secrets.compare_digest(x_internal_token, expected):
        raise HTTPException(401, "Invalid internal token")
```

### 3.3 Protect the route

`backend/TC_Scheduler/app/routers/users.py`

```python
from app.internal_auth import require_internal_token


@router.post("/{user_id}/delete", response_model=UserDeletedOut)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    _internal: None = Depends(require_internal_token),
) -> UserDeletedOut:
    user = mark_user_deleted(db, user_id)
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found")
    return user
```

The auth sweep treats only `2xx` as success, so this `404` is still fine: it
means the user never existed in the scheduler and auth will retry until the row
is gone (or the scheduler returns `204`). To keep the "always 204" rule, change
the body to return a `204` when `user is None`:

```python
@router.post("/{user_id}/delete", status_code=204)
def delete_user(user_id: int, db: Session = Depends(get_db),
                _internal: None = Depends(require_internal_token)):
    mark_user_deleted(db, user_id)
    return None
```

Use the `204` version if the auth sweep treats non-`2xx` as "retry".

### 3.4 Placeholder name

`backend/TC_Scheduler/app/services/circle/users.py`

Replace the constant and its two usages:

```python
DELETED_USERNAME_PREFIX = "MicroLendUser_"


def deleted_username(user_id: int) -> str:
    return f"{DELETED_USERNAME_PREFIX}{user_id}"
```

In `mark_user_deleted`:

```python
user.user_name = deleted_username(user_id)
# ...
names[index] = deleted_username(user_id)
```

Update tests that currently assert `"<deleted account>"`.

### 3.5 Tests

- Missing/invalid token returns `401`.
- Valid token returns `204` and sets `status = deleted`.
- Circle roster names become `MicroLendUser_<id>`.
- Second call is idempotent.

## 4. Environment

Add the same token to both service `.env` files. Generate it once and share it
across all services; `scripts/bootstrap-env.sh` should own the generation.

```dotenv
INTERNAL_SERVICE_TOKEN=<long random hex>
```

For local runs, `openssl rand -hex 32`.

Compose already uses `env_file` for both services, so no compose change is
needed as long as the variable is present in each `.env`.

## 5. Verification

Backends are not published to the host, so run checks inside the network.
The auth container has Node 18+ and `fetch`:

```bash
docker-compose exec auth-backend node -e '
  fetch("http://pool_svc:8000/internal/v1/users/1/delete", {
    method: "POST",
    headers: { "X-Internal-Token": process.env.INTERNAL_SERVICE_TOKEN },
  }).then(r => console.log("pool", r.status));
'

docker-compose exec auth-backend node -e '
  fetch("http://tc_scheduler:8001/internal/v1/users/1/delete", {
    method: "POST",
    headers: { "X-Internal-Token": process.env.INTERNAL_SERVICE_TOKEN },
  }).then(r => console.log("scheduler", r.status));
'
```

Expected: `204`. Then remove the header and expect `401`.

## 6. Order

1. Add token config and dependencies.
2. Deploy pool_svc and TC_Scheduler changes.
3. Add the token to both `.env` files and restart.
4. Run the verification commands.
5. Only then enable auth-side propagation.
