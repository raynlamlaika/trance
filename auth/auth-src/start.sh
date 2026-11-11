#!/bin/sh

set -eu

baseline_migration="20260912080333_increase_session_token_length"
migration_log="/tmp/prisma-migrate.log"

npx prisma generate

if npx prisma migrate deploy >"$migration_log" 2>&1; then
    cat "$migration_log"
else
    cat "$migration_log"

    if grep -q "Error: P3005" "$migration_log"; then
        npx prisma migrate resolve --applied "$baseline_migration"
        npx prisma migrate deploy
    else
        exit 1
    fi
fi

exec npm run dev
