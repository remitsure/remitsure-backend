#!/bin/sh
# Apply pending migrations, then start the API.
#
# If the database cannot be reached (Prisma P1001, P1002 or P1017), start anyway: /health
# still answers, /health/ready reports "db": false, and the indexer retries until the database
# is back. Any other migration error stops the start, so the API never runs on a half migrated
# schema.
set -u

out=$(npx prisma migrate deploy 2>&1)
status=$?
printf '%s\n' "$out"

if [ "$status" -ne 0 ]; then
  if printf '%s' "$out" | grep -Eq 'P1001|P1002|P1017'; then
    echo "database unreachable, starting without applying migrations"
  else
    echo "prisma migrate deploy failed, not starting" >&2
    exit "$status"
  fi
fi

exec node dist/server.js
