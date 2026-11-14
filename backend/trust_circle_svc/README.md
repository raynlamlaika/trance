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

- API boundary speaks **major units** (e.g. `1` = 1 MLC).
- The trust circle stores the **major-unit** value directly.
- When delegating money movement to `pool_svc`, the amount is converted to
  **minor units** (major × 100) for pool_svc's internal `amount_minor` field.
- Currency: `MLC`.

## Endpoints (all unauthenticated for MVP, internal-only)

| Method | Path                            | Body                                          | Status | Description                            |
| ------ | ------------------------------- | --------------------------------------------- | ------ | -------------------------------------- |
| POST   | `/internal/v1/circles`          | `{circle_id, data, cycle_time, amount, idempotency_key?}` | 201    | Create circle + run turn 0 immediately |
| GET    | `/internal/v1/circles`          | —                                             | 200    | List all circles                       |
| GET    | `/internal/v1/circles/{id}`     | —                                             | 200    | Get circle detail                      |
| POST   | `/internal/v1/circles/{id}/run` | —                                             | 200    | Manually run next turn                 |
| POST   | `/internal/v1/circles/run-due`  | —                                             | 200    | Run all circles whose turn is due      |

### Request: Create circle

```json
{
  "circle_id": 11,
  "data": [{"3": "bob"}, {"4": "joe"}, {"1": "zak"}],
  "cycle_time": 5,
  "amount": 1,
  "idempotency_key": "optional-key"
}
```

- `circle_id`: integer primary key for the circle.
- `data`: list of single-key dicts mapping `user_id` (string) to `username` (e.g. `[{"3": "bob"}, {"4": "joe"}]`). Min 1 entry. User ids are used for money movement; usernames are used in notifications.
- `cycle_time`: days between turns (min 1).
- `amount`: major units each payer gives the collector (min 1).

### Response: Circle

```json
{
  "id": 1,
  "member_ids": [3, 4, 1],
  "member_usernames": ["bob", "joe", "zak"],
  "amount_minor": 1,
  "cycle_time_days": 5,
  "current_turn": 1,
  "status": "active",
  "created_at": "...",
  "completed_at": null,
  "currency": "MLC"
}
```

## Turn schedule

- Turn 0 runs immediately at circle creation (day 0 / minute 0).
- Turn `i` is due at `created_at + i * cycle_time_days`.
- The collector for turn `i` is `member_ids[i]`; every other member pays
  `amount` to the collector.
- When every member has collected (`current_turn == len(member_ids)`), status →
  `completed`.

## Run locally

```bash
cd backend/trust_circle_svc
uv sync
uv run uvicorn app.main:app --reload --port 8001
```

Requires a live Postgres database (creates tables at import) and `pool_svc`
running for transfers.
