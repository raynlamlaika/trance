the split



csrf add the state for oath2

hey-api

## Running with Docker Compose

All services load their environment from per-service `.env` files (configured
via `env_file` in `docker-compose.yml`); there is no root `.env`.

1. Generate the per-service environment files:
   ```bash
   ./scripts/bootstrap-env.sh
   ```
   This also generates the shared JWT secret and the `NOTIFICATION_PRESENCE_KEY`
   used by `auth-svc` and `notif-svc` for friend-presence lookups.
2. Start the stack from the repository root:
   ```bash
   docker compose up --build
   ```

Service/container names:

| Service | Database | Env file |
|---|---|---|
| `auth-svc` | `auth-db` | `backend/auth/.env` |
| `notif-svc` | `notif-db` | `backend/notification-svc/.env` |
| `trustcircle-svc` | `trustcircle-db` | `backend/TrustCircl/.env` |
| `pool-svc` | `pool-db` | `backend/pool_svc/.env` |
| `loan-svc` | `loan-db` | `backend/loan-svc/.env` |
| `tc-scheduler-svc` | `tc-scheduler-db` | `backend/TC_Scheduler/.env` |

Each application service waits for its database healthcheck before starting, and
the `frontend` waits for every application service to start.

Older Docker installs only ship the legacy binary; use `docker-compose up --build`
if `docker compose` reports `unknown command`.

## Architecture and user flows

For diagrams and implementation notes covering account registration, email
verification, public profiles, and TrustCircle creation, see
[Authentication and user-flow guide](./backend/auth/README.md). Deeper guides
are available for [avatar handling](./backend/auth/AVATAR_FLOW.md),
[online status](./backend/auth/PRESENCE_FLOW.md),
[OAuth](./backend/auth/OAUTH_FLOW.md), and
[JWT sessions](./backend/auth/JWT_FLOW.md).
