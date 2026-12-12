#!/usr/bin/env bash
#
# Bootstrap the per-service .env files used by docker-compose.
#
# - Overwrites every service .env on each run.
# - Generates a fresh JWT secret shared by all services that verify auth tokens.
# - Generates the internal token required by loan-svc.
# - Generates a fresh notification presence key shared by auth + notification-svc.
# - Auto-detects the host LAN IP and writes LAN_IP/PUBLIC_ORIGIN to the ignored
#   root .env for Docker Compose interpolation.
# - Preserves existing GitHub OAuth + Gmail credentials from backend/auth/.env.
#   No credential is stored in this script: put them in backend/auth/.env
#   (see backend/auth/.env.example) before the first run.
#
# All services (and their databases) load their values from these per-service
# .env files. The root .env generated here only supplies Compose-level values.
#
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

JWT_SECRET="$(openssl rand -hex 32)"
PRESENCE_KEY="$(openssl rand -hex 32)"
INTERNAL_SERVICE_TOKEN="$(openssl rand -hex 32)"
LAN_IP="${LAN_IP:-$("$ROOT/scripts/detect-lan-ip.sh")}"
PUBLIC_ORIGIN="${PUBLIC_ORIGIN:-https://$LAN_IP}"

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
  grep -E '^(GMAIL_USER|GMAIL_APP_PASSWORD|GITHUB_CLIENT_ID|GITHUB_CLIENT_SECRET|OAUTH_SESSION_SECRET)=' \
    "$AUTH_ENV" > "$PRESERVE_FILE" || true
fi

get_preserved() {
  sed -n "s/^$1=//p" "$PRESERVE_FILE" | tail -n1
}

GMAIL_USER="$(get_preserved GMAIL_USER)"
GMAIL_APP_PASSWORD="$(get_preserved GMAIL_APP_PASSWORD)"
GITHUB_CLIENT_ID="$(get_preserved GITHUB_CLIENT_ID)"
GITHUB_CLIENT_SECRET="$(get_preserved GITHUB_CLIENT_SECRET)"
OAUTH_SESSION_SECRET="$(get_preserved OAUTH_SESSION_SECRET)"
OAUTH_SESSION_SECRET="${OAUTH_SESSION_SECRET:-$(openssl rand -hex 32)}"

for name in GMAIL_USER GMAIL_APP_PASSWORD GITHUB_CLIENT_ID GITHUB_CLIENT_SECRET; do
  if [[ -z "${!name}" ]]; then
    printf 'warning: %s is not set in backend/auth/.env (see backend/auth/.env.example)\n' "$name" >&2
  fi
done

# ---------------------------------------------------------------------------
# auth (auth-svc + auth-db)
# ---------------------------------------------------------------------------
write_env "backend/auth/.env" <<EOF
# ============================================
# Auth database
# ============================================
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=auth

# ============================================
# Auth backend
# ============================================
DB_HOST=auth-db
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres

PORT=3000
DATABASE_URL=postgresql://postgres:postgres@auth-db:5432/auth?schema=public
NODE_ENV=production
FRONTEND_URL=$PUBLIC_ORIGIN

DB_NAME=auth

AUTH_PORT=3000
JWT_SECRET=$JWT_SECRET
ACCESS_TOKEN_EXPIRATION=15m
REFRESH_TOKEN_EXPIRATION=7d
NOTIFICATION_PRESENCE_KEY=$PRESENCE_KEY
INTERNAL_SERVICE_TOKEN=$INTERNAL_SERVICE_TOKEN

# ============================================
# Gmail (email verification)
# ============================================
GMAIL_USER=$GMAIL_USER
GMAIL_APP_PASSWORD=$GMAIL_APP_PASSWORD

# ============================================
# GitHub OAuth
# ============================================
GITHUB_CLIENT_ID=$GITHUB_CLIENT_ID
GITHUB_CLIENT_SECRET=$GITHUB_CLIENT_SECRET
GITHUB_CALLBACK_URL=$PUBLIC_ORIGIN/auth/github/callback
OAUTH_SESSION_SECRET=$OAUTH_SESSION_SECRET
EOF

# ---------------------------------------------------------------------------
# notification (notif-svc + notif-db)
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
# pool-svc (own database: pool-db)
# ---------------------------------------------------------------------------
write_env "backend/pool_svc/.env" <<EOF
JWT_KEY=$JWT_SECRET
JWT_ALGO=HS256

DB_URL_POOL=postgresql+psycopg://pool_svc:12345678@pool-db:5432/pool_db
CORS_ORIGIN=$PUBLIC_ORIGIN,http://localhost:5173
NOTIFY_BASE_URL=http://notif-svc:3001
AUTH_BASE_URL=http://auth-svc:3000

# pool-db container
POSTGRES_USER=pool_svc
POSTGRES_PASSWORD=12345678
POSTGRES_DB=pool_db

IS_TEST=false
LOG_LEVEL=INFO
EOF

# ---------------------------------------------------------------------------
# tc-scheduler-svc (own database: tc-scheduler-db)
# ---------------------------------------------------------------------------
write_env "backend/TC_Scheduler/.env" <<EOF
DB_URL_TC=postgresql+psycopg://trust_circle_svc:12345678@tc-scheduler-db:5432/trust_circle_db
POOL_SVC_URL=http://pool-svc:8000
AUTH_BASE_URL=http://auth-svc:3000
CORS_ORIGIN=$PUBLIC_ORIGIN,http://localhost:5173
NOTIFY_BASE_URL=http://notif-svc:3001

# tc-scheduler-db container
POSTGRES_USER=trust_circle_svc
POSTGRES_PASSWORD=12345678
POSTGRES_DB=trust_circle_db

# Auth / JWT (must match the auth service JWT_SECRET)
JWT_SECRET=$JWT_SECRET
JWT_ALGO=HS256

IS_TEST=false
IS_DEV=prod
LOG_LEVEL=INFO
EOF

# ---------------------------------------------------------------------------
# TrustCircl (trustcircle-svc + trustcircle-db)
# ---------------------------------------------------------------------------
write_env "backend/TrustCircl/.env" <<EOF
POSTGRES_DB=trustcircle
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres

DATABASE_URL=postgresql://postgres:postgres@trustcircle-db:5432/trustcircle?schema=public
NODE_ENV=development
PORT=8080

JWT_SECRET=$JWT_SECRET
NOTIFY_BASE_URL=http://notif-svc:3001
TC_SCHEDULER_URL=http://tc-scheduler-svc:8001
AUTH_BASE_URL=http://auth-svc:3000
CORS_ORIGINS=$PUBLIC_ORIGIN,http://localhost:5173
EOF

# ---------------------------------------------------------------------------
# loan-svc + loan-db
# ---------------------------------------------------------------------------
write_env "backend/loan-svc/.env" <<EOF
NODE_ENV=development
PORT=8003
LOG_LEVEL=info

DATABASE_URL=postgresql://loan_svc:12345678@loan-db:5432/loan_db?schema=public
JWT_SECRET=$JWT_SECRET
JWT_ALGO=HS256

POOL_SVC_URL=http://pool-svc:8000
MIN_MEMBERSHIP_DAYS=30
MAX_CONTRIBUTION_MULTIPLIER=2
MAX_POOL_SHARE_PERCENT=20
NOTIFY_BASE_URL=http://notif-svc:3001
DEFAULT_AFTER_DAYS=30
INTERNAL_SERVICE_TOKEN=$INTERNAL_SERVICE_TOKEN

# loan-db container
POSTGRES_USER=loan_svc
POSTGRES_PASSWORD=12345678
POSTGRES_DB=loan_db
EOF

# ---------------------------------------------------------------------------
# Compose-level interpolation values
# ---------------------------------------------------------------------------
write_env ".env" <<EOF
# Generated by scripts/bootstrap-env.sh for Docker Compose interpolation only.
# Service configuration lives in the per-service .env files.
LAN_IP=$LAN_IP
PUBLIC_ORIGIN=$PUBLIC_ORIGIN
EOF

echo "done: JWT_SECRET and NOTIFICATION_PRESENCE_KEY regenerated"
echo "detected LAN_IP=$LAN_IP"