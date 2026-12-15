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
- List the authenticated user's circles: `GET /m6/api/v1/circles/me`
- Get one of the authenticated user's circles: `GET /m6/api/v1/circles/{id}`
- Resume a paused circle as its creator: `POST /m6/api/v1/circles/{id}/resume`
- Daily cron (APScheduler) runs at 00:00 UTC and executes all due turns.
- Create and resume only change state; they do not execute a turn.

## Money convention

- API boundary speaks **major units** (e.g. `1` = 1 MLC).
- The trust circle stores the **major-unit** value directly.
- When delegating money movement to `pool_svc`, the amount is converted to
  **minor units** (major × 100) for pool_svc's internal `amount_minor` field.
- Currency: `MLC`.

## Endpoints

| Method | Path                            | Body                                          | Status | Description                         |
| ------ | ------------------------------- | --------------------------------------------- | ------ | ----------------------------------- |
| POST   | `/internal/v1/circles`          | `{circle_id, data, cycle_time, amount, idempotency_key?}` | 201    | Create circle, do not run a turn    |
| GET    | `/m6/api/v1/circles/me`         | —                                             | 200    | List the caller's circles           |
| GET    | `/m6/api/v1/circles/{id}`       | —                                             | 200    | Get one of the caller's circles     |
| POST   | `/m6/api/v1/circles/{id}/resume` | —                                            | 200    | Resume a paused circle as its creator |

The internal list, get, manual run, resume, and run-due routes have been removed.
The cron calls `run_due_circles()` directly.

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

- Turn 0 becomes due immediately when the circle is created, but it is not
  executed by the create call.
- The daily cron executes due turns at 00:00 UTC. A turn due at any time during
  the day is executed by the next midnight run.
- There is no startup catch-up: if the service is down at 00:00 UTC, due turns
  run at the next midnight run.
- Later turns are due at `last_turn_at + cycle_time_days`.
- The collector for a turn is `member_ids[current_turn]`; every other member
  pays `amount` to the collector.
- When every member has collected (`current_turn == len(member_ids)`), the next
  round starts or the status becomes `completed`.
- Creating a circle and resuming a paused circle only change state. Neither
  executes a turn.

## Run locally

```bash
cd backend/trust_circle_svc
uv sync
uv run uvicorn app.main:app --reload --port 8001
```

Requires a live Postgres database (creates tables at import) and `pool_svc`
running for transfers.
