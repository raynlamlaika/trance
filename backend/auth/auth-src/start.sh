
#!/bin/sh

set -eu

npx prisma generate
npx prisma db push

exec npm run dev
