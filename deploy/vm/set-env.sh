#!/usr/bin/env bash
# Sets one variable in /opt/df18/shared/.env, reading the value from stdin (so it stays out of the
# process list and shell history), e.g.
#   read -rs V && printf '%s' "$V" | sudo bash set-env.sh SMTP_URL; unset V
# Restart df18-web and df18-admin afterwards for the apps to see it.
set -euo pipefail

NAME="${1:?usage: set-env.sh NAME  (value on stdin)}"
ENV_FILE=/opt/df18/shared/.env
[[ "$NAME" =~ ^[A-Z][A-Z0-9_]*$ ]] || { echo "invalid variable name: $NAME" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || { echo "run as root" >&2; exit 1; }
[ -f "$ENV_FILE" ] || { echo "$ENV_FILE is missing (init-env.sh first)" >&2; exit 1; }
IFS= read -r VALUE || [ -n "$VALUE" ]
[ -n "$VALUE" ] || { echo "empty value" >&2; exit 1; }
case "$VALUE" in *$'\n'* | *'#'*) echo "value must be one line without '#'" >&2; exit 1 ;; esac

umask 077
tmp="$(mktemp "$ENV_FILE.XXXXXX")"
DF18_VALUE="$VALUE" awk -v name="$NAME" '
  BEGIN { value = ENVIRON["DF18_VALUE"]; done = 0 }
  index($0, name "=") == 1 { if (!done) print name "=" value; done = 1; next }
  { print }
  END { if (!done) print name "=" value }
' "$ENV_FILE" >"$tmp"
chown df18:df18 "$tmp"
chmod 600 "$tmp"
mv -f "$tmp" "$ENV_FILE"
echo "set $NAME in $ENV_FILE"
