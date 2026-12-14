#!/bin/sh

set -eu

npx prisma generate
npx prisma db push

if [ "$#" -eq 0 ]; then
    set -- npm run dev
fi
exec "$@"
