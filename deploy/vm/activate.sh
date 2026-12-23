#!/usr/bin/env bash
# Activates a release on the VM. Run as user df18 (GitHub Actions does this over SSH):
#   bash /opt/df18/releases/<id>/ops/activate.sh <id>
# migrate → seed an empty database → point `current` at the release → restart df18-web + df18-admin
# → health check. A failed health check points `current` back at the previous release and restarts
# it; on the first deploy there is none, so the new release stays in place for diagnosis.
set -euo pipefail

BASE=/opt/df18
ENV_FILE=$BASE/shared/.env
KEEP=3
REL="${1:?usage: activate.sh <release-id>}"
NEW="$BASE/releases/$REL"
SYSTEMCTL=/usr/bin/systemctl

log() { echo "[activate] $*"; }
fail() { echo "[activate] ERROR: $*" >&2; exit 1; }

for part in web/apps/web/server.js admin/apps/admin/server.js tools/migrate.mjs tools/seed.mjs ops/run-job.sh; do
  [ -e "$NEW/$part" ] || fail "release $REL is incomplete (missing $part)"
done
[ -r "$ENV_FILE" ] || fail "$ENV_FILE is missing"
# The release `current` points at now, if any. readlink -e (unlike -f) fails for a missing link,
# and only a directory under releases/ counts.
PREV=""
if [ -L "$BASE/current" ]; then
  PREV="$(readlink -e "$BASE/current" 2>/dev/null || true)"
  case "$PREV" in "$BASE"/releases/?*) [ -d "$PREV" ] || PREV="" ;; *) PREV="" ;; esac
fi

restart() { sudo -n "$SYSTEMCTL" restart df18-web.service df18-admin.service; }

healthy() {
  local i
  for i in $(seq 1 20); do
    if curl -fsS -o /dev/null --max-time 10 http://127.0.0.1:3100/ &&
      curl -fsS -o /dev/null --max-time 10 http://127.0.0.1:3101/; then
      return 0
    fi
    sleep 3
  done
  return 1
}

# Collections, indexes and data migrations are idempotent; the old release keeps serving meanwhile.
log "migrate ($REL)"
(cd "$NEW/tools" && node --env-file="$ENV_FILE" migrate.mjs)
# Initial content for an empty database only; never re-creates content deleted in the CMS.
log "seed (only if the database is empty)"
(cd "$NEW/tools" && node --env-file="$ENV_FILE" seed.mjs --if-empty)

log "switch current → $REL"
ln -sfn "$NEW" "$BASE/current.next"
mv -T "$BASE/current.next" "$BASE/current"
restart

if ! healthy; then
  echo "[activate] health check failed for $REL" >&2
  if [ -n "$PREV" ] && [ -d "$PREV" ] && [ "$PREV" != "$NEW" ]; then
    log "rolling back to $(basename "$PREV")"
    ln -sfn "$PREV" "$BASE/current.next"
    mv -T "$BASE/current.next" "$BASE/current"
    restart
    healthy && log "rollback healthy" || echo "[activate] rollback is unhealthy too — check journalctl -u df18-web -u df18-admin" >&2
  else
    echo "[activate] no previous release to roll back to; $REL stays current — check journalctl -u df18-web -u df18-admin" >&2
  fi
  exit 1
fi
log "healthy: web :3100, admin :3101"

# Fresh feeds for a fresh release (the timer does it every 30 minutes anyway).
"$NEW/ops/run-job.sh" refresh-feeds >/dev/null 2>&1 || log "refresh-feeds failed (non-fatal)"

# Keep the newest $KEEP releases, never the active or the previous one.
CURRENT="$(readlink -f "$BASE/current")"
ls -1dt "$BASE"/releases/*/ 2>/dev/null | sed 's:/*$::' | tail -n +$((KEEP + 1)) | while read -r dir; do
  [ "$dir" = "$CURRENT" ] || [ "$dir" = "$PREV" ] || rm -rf -- "$dir"
done
log "done: $REL"
