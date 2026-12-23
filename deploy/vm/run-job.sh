#!/usr/bin/env bash
# Runs one scheduled job through the web app: run-job.sh <job>
# (POST http://127.0.0.1:3100/api/cron/<job> with the CRON_SECRET from /opt/df18/shared/.env).
# Used by df18-job@<job>.service. Output lines carry syslog prefixes: <3> error, <5> notice.
set -uo pipefail

JOB="${1:?usage: run-job.sh <job>}"
ENV_FILE=/opt/df18/shared/.env
SECRET="$(sed -n 's/^CRON_SECRET=//p' "$ENV_FILE" | tail -n 1 | sed 's/^"\(.*\)"$/\1/')"
if [ -z "$SECRET" ]; then
  echo "<3>CRON_SECRET is not set in $ENV_FILE"
  exit 1
fi

# The secret goes through curl's config on stdin, so it never shows up in the process list.
OUT="$(printf 'header = "Authorization: Bearer %s"\n' "$SECRET" |
  curl -sS --config - --max-time 300 -X POST -w '\n%{http_code}' "http://127.0.0.1:3100/api/cron/$JOB" 2>&1)"
STATUS="$(printf '%s' "$OUT" | tail -n 1)"
BODY="$(printf '%s' "$OUT" | sed '$d' | tr '\n' ' ')"

if [ "$STATUS" != "200" ]; then
  echo "<3>$JOB failed (HTTP $STATUS): ${BODY:0:2000}"
  exit 1
fi
case "$JOB" in
  # Every-minute jobs: silent when they succeed.
  publish-scheduled | drain-outbox | sla-check) ;;
  *) echo "<5>$JOB ok: ${BODY:0:300}" ;;
esac
