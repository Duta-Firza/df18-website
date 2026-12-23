#!/usr/bin/env bash
# certbot --manual-auth-hook for `install.sh cert-dns` (DNS-01, TXT records added by hand in the DNS
# panel). Every challenge is appended to $DF18_ACME_STATE/records as "<name> <value>", which
# install.sh prints for the operator. On the last challenge the hook blocks until every
# authoritative name server of the zone serves every value (a lagging secondary can take an hour):
# Let's Encrypt asks the authoritative servers from several places, so one stale server fails the
# whole order. DF18_ACME_WAIT caps the wait in seconds (default 3 days: the records are added by
# hand, maybe the next day, and Let's Encrypt keeps pending authorizations for 7 days). Progress is
# written to $DF18_ACME_STATE/status every minute.
set -euo pipefail

STATE="${DF18_ACME_STATE:-}"
if [ -z "$STATE" ] || [ ! -d "$STATE" ]; then
  echo "acme-dns-hook: only for install.sh cert-dns (DF18_ACME_STATE is not set)" >&2
  exit 1
fi
: "${CERTBOT_DOMAIN:?}" "${CERTBOT_VALIDATION:?}"
printf '_acme-challenge.%s %s\n' "$CERTBOT_DOMAIN" "$CERTBOT_VALIDATION" >>"$STATE/records"
[ "${CERTBOT_REMAINING_CHALLENGES:-0}" = 0 ] || exit 0

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
deadline=$(($(date +%s) + ${DF18_ACME_WAIT:-259200}))
until node "$HERE/acme-dns-check.mjs" "$STATE/records" >"$STATE/status.tmp" 2>&1; do
  mv -f "$STATE/status.tmp" "$STATE/status"
  if [ "$(date +%s)" -ge "$deadline" ]; then
    echo "acme-dns-hook: timed out waiting for the TXT records" >&2
    cat "$STATE/status" >&2
    exit 1
  fi
  sleep 60
done
mv -f "$STATE/status.tmp" "$STATE/status"
echo "acme-dns-hook: every name server serves every record"
cat "$STATE/status"
