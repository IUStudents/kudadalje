#!/bin/sh
set -eu

if [ "${SEED_TEST_USERS:-false}" != "true" ]; then
  echo "Mock/test seed disabled (set SEED_TEST_USERS=true to opt in)."
  exit 0
fi

exec ./node_modules/.bin/prisma db execute --file prisma/seed/seed.sql
