#!/usr/bin/env bash
# Creates /opt/df18/shared/.env from env.production.example with fresh random secrets, generated on
# the VM so they never leave it. Refuses to overwrite an existing file.
#   sudo bash init-env.sh
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TEMPLATE="$HERE/env.production.example"
[ -f "$TEMPLATE" ] || TEMPLATE="$HERE/../env.production.example"
ENV_FILE=/opt/df18/shared/.env
[ "$(id -u)" -eq 0 ] || { echo "run as root" >&2; exit 1; }
[ -e "$ENV_FILE" ] && { echo "$ENV_FILE already exists — change single values with set-env.sh" >&2; exit 1; }
id df18 >/dev/null 2>&1 || { echo "user df18 is missing (install.sh system first)" >&2; exit 1; }

umask 077
tmp="$(mktemp)"
while IFS= read -r line || [ -n "$line" ]; do
  while [[ "$line" == *__RANDOM__* ]]; do line="${line/__RANDOM__/$(openssl rand -hex 32)}"; done
  line="${line/__MONGO_PASSWORD__/$(openssl rand -hex 24)}"
  printf '%s\n' "$line"
done <"$TEMPLATE" >"$tmp"
install -m 600 -o df18 -g df18 "$tmp" "$ENV_FILE"
rm -f "$tmp"
echo "created $ENV_FILE (secrets generated here; still to fill: $(grep -o '__[A-Z_]*__' "$ENV_FILE" | sort -u | tr '\n' ' '))"
