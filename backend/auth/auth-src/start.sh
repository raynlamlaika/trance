#!/bin/sh

set -eu

baseline_migration="20260912080333_increase_session_token_length"
migration_log="/tmp/prisma-migrate.log"

npx prisma generate --config prisma7.config.js

if npx prisma migrate deploy --config prisma7.config.js >"$migration_log" 2>&1; then
    cat "$migration_log"
else
    cat "$migration_log"

    if grep -q "Error: P3005" "$migration_log"; then
        echo "Existing database detected. Applying baseline..."

        npx prisma migrate resolve --config prisma7.config.js --applied "$baseline_migration"
        npx prisma migrate deploy --config prisma7.config.js

    elif grep -q "Error: P3009" "$migration_log"; then
        echo "A failed migration was detected."
        echo "Manual migration repair is required."
        exit 1

    else
        echo "Prisma migration failed."
        exit 1
    fi
fi

if [ "$#" -eq 0 ]; then
    set -- npm run dev
fi
exec "$@"
