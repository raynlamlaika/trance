#!/usr/bin/env bash
#
# Bootstrap the per-service .env files used by docker-compose.
#
# - Overwrites every service .env on each run.
# - Generates a fresh JWT secret shared by all services that verify auth tokens.
# - Generates the internal token required by loan-svc.
# - Generates a fresh notification presence key shared by auth + notification-svc
#   and mirrors it into the root .env (required for compose interpolation).
# - Preserves existing Google OAuth + Gmail credentials from backend/auth/.env.
#
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

JWT_SECRET="$(openssl rand -hex 32)"
PRESENCE_KEY="$(openssl rand -hex 32)"
INTERNAL_SERVICE_TOKEN="$(openssl rand -hex 32)"

TMPDIR="$(mktemp -d)"
trap 'rm -rf "$TMPDIR"' EXIT

write_env() {
  local rel="$1"
  local path="$ROOT/$rel"
  mkdir -p "$(dirname "$path")"
  cat > "$path"
  printf 'wrote %s\n' "$rel"
}

# ---------------------------------------------------------------------------
# Preserve third-party credentials from the current auth .env
# ---------------------------------------------------------------------------
AUTH_ENV="$ROOT/backend/auth/.env"
PRESERVE_FILE="$TMPDIR/auth-preserve"
: > "$PRESERVE_FILE"

if [[ -f "$AUTH_ENV" ]]; then
  grep -E '^(GOOGLE_CLIENT_ID|GOOGLE_CLIENT_SECRET|GMAIL_USER|GMAIL_APP_PASSWORD)=' \
    "$AUTH_ENV" > "$PRESERVE_FILE" || true
fi

get_preserved() {
  sed -n "s/^$1=//p" "$PRESERVE_FILE" | tail -n1
}

GOOGLE_CLIENT_ID="$(get_preserved GOOGLE_CLIENT_ID)"
GOOGLE_CLIENT_SECRET="$(get_preserved GOOGLE_CLIENT_SECRET)"
GMAIL_USER="$(get_preserved GMAIL_USER)"
GMAIL_APP_PASSWORD="$(get_preserved GMAIL_APP_PASSWORD)"

# ---------------------------------------------------------------------------
# auth (auth-backend + auth-database)
# ---------------------------------------------------------------------------
write_env "backend/auth/.env" <<EOF
# Auth database
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=auth

# Auth backend
DB_HOST=auth-database
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=auth

PORT=3000
AUTH_PORT=3000
DATABASE_URL=postgresql://postgres:postgres@auth-database:5432/auth?schema=public
NODE_ENV=development

JWT_SECRET=$JWT_SECRET
ACCESS_TOKEN_EXPIRATION=15m
REFRESH_TOKEN_EXPIRATION=7d

# Cross-service
FRONTEND_URL=http://localhost:8080
NOTIFY_BASE_URL=http://notif-api:3001
NOTIFICATION_PRESENCE_KEY=$PRESENCE_KEY

# Google OAuth (preserved from previous .env when present)
GOOGLE_CLIENT_ID=$GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET=$GOOGLE_CLIENT_SECRET
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# Gmail (preserved from previous .env when present)
GMAIL_USER=$GMAIL_USER
GMAIL_APP_PASSWORD=$GMAIL_APP_PASSWORD
EOF

# ---------------------------------------------------------------------------
# notification-svc (notif-api + notif-db)
# ---------------------------------------------------------------------------
write_env "backend/notification-svc/.env" <<EOF
DATABASE_URL=postgresql://root:password@notif-db:5432/microlend_notifications?schema=public
JWT_SECRET=$JWT_SECRET
NOTIFICATION_PRESENCE_KEY=$PRESENCE_KEY

# notif-db container
POSTGRES_USER=root
POSTGRES_PASSWORD=password
POSTGRES_DB=microlend_notifications
EOF

# ---------------------------------------------------------------------------
# pool_svc (own database: pool_db)
# ---------------------------------------------------------------------------
write_env "backend/pool_svc/.env" <<EOF
JWT_KEY=$JWT_SECRET
JWT_ALGO=HS256

DB_URL_POOL=postgresql+psycopg://pool_svc:12345678@pool-db:5432/pool_db
CORS_ORIGIN=http://localhost:8080
NOTIFY_BASE_URL=http://notif-api:3001
AUTH_BASE_URL=http://auth-backend:3000

IS_TEST=false
LOG_LEVEL=INFO
EOF

# ---------------------------------------------------------------------------
# TC_Scheduler (own database: trust_circle_db)
# ---------------------------------------------------------------------------
write_env "backend/TC_Scheduler/.env" <<EOF
DB_URL_TC=postgresql+psycopg://trust_circle_svc:12345678@tc-scheduler-db:5432/trust_circle_db
POOL_SVC_URL=http://pool_svc:8000
AUTH_BASE_URL=http://auth-backend:3000
CORS_ORIGIN=http://localhost:8080
NOTIFY_BASE_URL=http://notif-api:3001

# Auth / JWT (must match the auth service JWT_SECRET)
JWT_SECRET=$JWT_SECRET
JWT_ALGO=HS256

IS_TEST=false
IS_DEV=prod
LOG_LEVEL=INFO
EOF

# ---------------------------------------------------------------------------
# TrustCircl (trustcircle-backend + trustcircle-database)
# ---------------------------------------------------------------------------
write_env "backend/TrustCircl/.env" <<EOF
POSTGRES_DB=trustcircle
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres

DATABASE_URL=postgresql://postgres:postgres@trustcircle-database:5432/trustcircle?schema=public
NODE_ENV=development
PORT=8080

JWT_SECRET=$JWT_SECRET
NOTIFY_BASE_URL=http://notif-api:3001
TC_SCHEDULER_URL=http://tc_scheduler:8001
AUTH_BASE_URL=http://auth-backend:3000
CORS_ORIGINS=http://localhost:8080,http://localhost:5173
EOF

# ---------------------------------------------------------------------------
# loan-svc (loan-db)
# ---------------------------------------------------------------------------
write_env "backend/loan-svc/.env" <<EOF
NODE_ENV=development
PORT=8003
LOG_LEVEL=info

DATABASE_URL=postgresql://loan_svc:12345678@loan-db:5432/loan_db?schema=public
JWT_SECRET=$JWT_SECRET
JWT_ALGO=HS256

POOL_SVC_URL=http://pool_svc:8000
MIN_MEMBERSHIP_DAYS=30
MAX_CONTRIBUTION_MULTIPLIER=2
MAX_POOL_SHARE_PERCENT=20
NOTIFY_BASE_URL=http://notif-api:3001
DEFAULT_AFTER_DAYS=30
INTERNAL_SERVICE_TOKEN=$INTERNAL_SERVICE_TOKEN
EOF

# ---------------------------------------------------------------------------
# Root .env: docker-compose interpolation requires NOTIFICATION_PRESENCE_KEY
# ---------------------------------------------------------------------------
ROOT_ENV="$ROOT/.env"
touch "$ROOT_ENV"
if grep -q '^NOTIFICATION_PRESENCE_KEY=' "$ROOT_ENV"; then
  sed "s|^NOTIFICATION_PRESENCE_KEY=.*|NOTIFICATION_PRESENCE_KEY=$PRESENCE_KEY|" \
    "$ROOT_ENV" > "$TMPDIR/root.env"
  mv "$TMPDIR/root.env" "$ROOT_ENV"
else
  printf '\nNOTIFICATION_PRESENCE_KEY=%s\n' "$PRESENCE_KEY" >> "$ROOT_ENV"
fi
printf 'updated %s (NOTIFICATION_PRESENCE_KEY)\n' ".env"

echo "done: JWT_SECRET and NOTIFICATION_PRESENCE_KEY regenerated"
