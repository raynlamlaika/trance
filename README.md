the split



csrf add the state for oath2

hey-api

## Running with Docker Compose

1. Create the root environment file and set the shared presence key:
   ```bash
   cp .env.example .env
   sed -i "s/^NOTIFICATION_PRESENCE_KEY=.*/NOTIFICATION_PRESENCE_KEY=$(openssl rand -hex 32)/" .env
   ```
2. Create the loan service environment file if it is missing:
   ```bash
   [ -f backend/loan-svc/.env ] || cp backend/loan-svc/.env.example backend/loan-svc/.env
   ```
3. Start the stack from the repository root (Compose auto-loads the root `.env`):
   ```bash
   docker compose up --build
   ```

`NOTIFICATION_PRESENCE_KEY` must be set in the root `.env`; it is shared between
`auth-backend` and `notif-api` for friend-presence lookups. Other shared values
(Postgres, pool_svc, trust_circle_svc, nginx) live in `backend/.env`.

Older Docker installs only ship the legacy binary; use `docker-compose up --build`
if `docker compose` reports `unknown command`.
