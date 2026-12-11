the split



csrf add the state for oath2

hey-api

## Running with Docker Compose

All services load their environment from per-service `.env` files (configured
via `env_file` in `docker-compose.yml`). The ignored root `.env` is generated
only for Compose interpolation of `LAN_IP` and `PUBLIC_ORIGIN`.

1. Generate the per-service environment files:
   ```bash
   ./scripts/bootstrap-env.sh
   ```
   This also generates the shared JWT secret and the `NOTIFICATION_PRESENCE_KEY`
   used by `auth-svc` and `notif-svc` for friend-presence lookups. It detects
   the host LAN IP automatically and writes it to the root `.env`.
2. Start the stack from the repository root:
   ```bash
   make up-detached
   ```
   `make` re-detects the LAN IP on every start. To use plain Compose instead:
   ```bash
   docker compose up --build
   ```
   Plain Compose uses the `LAN_IP` from the generated root `.env`; set
   `LAN_IP=...` explicitly or re-run `make up-detached` after the laptop address
   changes.

The frontend serves HTTPS on port 443 and redirects port 8080 to HTTPS. Import
`certs/rootCA.pem` as a trusted root CA on every client device before opening
`https://<LAN_IP>`. The certificate is regenerated for the current `LAN_IP` at
container startup while the same CA is kept in `./certs`.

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

Older Docker installs only ship the legacy binary; Make targets automatically
fall back to `docker-compose`, and you can still use `docker-compose up --build`
directly if `docker compose` reports `unknown command`.

## Architecture and user flows

For diagrams and implementation notes covering account registration, email
verification, public profiles, and TrustCircle creation, see
[Authentication and user-flow guide](./backend/auth/README.md). Deeper guides
are available for [avatar handling](./backend/auth/AVATAR_FLOW.md),
[online status](./backend/auth/PRESENCE_FLOW.md),
[OAuth](./backend/auth/OAUTH_FLOW.md), and
[JWT sessions](./backend/auth/JWT_FLOW.md).
