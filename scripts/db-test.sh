#!/usr/bin/env bash
# Runs every database test on a throwaway Postgres database.
# Each test file gets a fresh database: Supabase stand-ins, all migrations in
# order, the test helpers, then the test. Stops at the first failure.
#
# Needs psql and a Postgres server (CI starts one). Uses the usual PG* env vars.
set -euo pipefail
export PGOPTIONS="${PGOPTIONS:-} -c client_min_messages=warning"
cd "$(dirname "$0")/.."

PSQL=(psql -X -q -v ON_ERROR_STOP=1 --no-psqlrc)
DB="nono_test_$$"
status=0

for test in supabase/tests/*.test.sql; do
  "${PSQL[@]}" -d postgres -c "drop database if exists $DB" -c "create database $DB" >/dev/null
  {
    cat supabase/tests/_supabase_stub.sql
    for m in supabase/migrations/*.sql; do cat "$m"; done
    cat supabase/tests/_helpers.sql
    cat "$test"
  } > /tmp/nono-db-test.sql
  if "${PSQL[@]}" -d "$DB" -f /tmp/nono-db-test.sql >/tmp/nono-db-test.log 2>&1; then
    echo "PASS $test"
  else
    echo "FAIL $test"
    grep -E "ERROR|FAILED|Expected" /tmp/nono-db-test.log | head -20
    status=1
  fi
done

"${PSQL[@]}" -d postgres -c "drop database if exists $DB" >/dev/null
exit $status
