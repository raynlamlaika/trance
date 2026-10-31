# Trust Circle Service

A FastAPI + PostgreSQL service that runs **trust circles** (rotating savings):
a group of members contributes a fixed amount each cycle; one member (the
collector) receives the total from everyone else. The collector rotates every
`cycle_time` days until every member has collected once, then the circle is
marked `completed`.

This service owns the circle state and cron scheduling. Money movement is
delegated to `pool_svc` via its internal `POST /internal/v1/transfer` endpoint
(debit payer → credit collector).

## Features

- Create a trust circle: `POST /internal/v1/circles`
- List circles: `GET /internal/v1/circles`
- Get one circle: `GET /internal/v1/circles/{id}`
- Manually run the next turn: `POST /internal/v1/circles/{id}/run`
- Run all due circles (cron entrypoint): `POST /internal/v1/circles/run-due`
- Daily cron (APScheduler) runs at 00:00 UTC calling `run-due`.

## Money convention

- API boundary speaks **major units** (e.g. `50`).
- Internals store **integer minor units** (`*_minor`, ×100) via `to_minor` /
  `to_major` (see `app/schemas.py`).
- Currency: `MLC`.

## Endpoints (all unauthenticated for MVP, internal-only)

| Method | Path | Body | Status | Description |
|--------|------|------|--------|-------------|
| POST | `/internal/v1/circles` | `{ids, cycle_time, amount, idempotency_key?}` | 201 | Create circle + run turn 0 immediately |
| GET | `/internal/v1/circles` | — | 200 | List all circles |
| GET | `/internal/v1/circles/{id}` | — | 200 | Get circle detail |
| POST | `/internal/v1/circles/{id}/run` | — | 200 | Manually run next turn |
| POST | `/internal/v1/circles/run-due` | — | 200 | Run all circles whose turn is due |

### Request: Create circle

```json
{
  "ids": [4, 2, 1, 5, 3],
  "cycle_time": 5,
  "amount": 50,
  "idempotency_key": "optional-key"
}
```

- `ids`: member user ids in rotation order (min 2).
- `cycle_time`: days between turns (min 1).
- `amount`: major units each payer gives the collector (min 100).

### Response: Circle

```json
{
  "circle_id": "<uuid>",
  "member_ids": [4, 2, 1, 5, 3],
  "amount_minor": 50,
  "cycle_time_days": 5,
  "current_turn": 1,
  "status": "active",
  "created_at": "...",
  "completed_at": null,
  "currency": "MLC"
}
```

`amount_minor` is serialized back to major units in the response.

## Turn schedule

- Turn 0 runs immediately at circle creation (day 0 / minute 0).
- Turn `i` is due at `created_at + i * cycle_time_days`.
- The collector for turn `i` is `member_ids[i]`; every other member pays
  `amount` to the collector.
- When every member has collected (`current_turn == len(ids)`), status →
  `completed`.

## Environment variables

| Var | Default | Description |
|-----|---------|-------------|
| `DB_URL` | `postgresql+psycopg://micro:12345678@localhost:5433/trust_circle` | Postgres connection |
| `POOL_SVC_URL` | `http://pool_backend:8000` | pool_svc base URL for transfers |
| `CORS_ORIGIN` | `http://localhost:5173,http://localhost:3000` | CORS origins |
| `SERVICE_NAME` | `trust-circle-svc` | Service name |

## Run locally

```bash
cd backend/trust_circle_svc
uv sync
uv run uvicorn app.main:app --reload
```

Requires a live Postgres database (creates tables at import) and `pool_svc`
running for transfers.

## Docker

Build context: `./backend/trust_circle_svc`. Exposes port 8001. Wired into the
root `docker-compose.yml` as `trust-circle-backend` on the `pool-net` network.



