#!/usr/bin/env bash
# Creates (or updates) the MongoDB user df18-app with access to the df18 database ONLY.
# Run once, by an admin, on the VM over SSH — it asks for the MongoDB admin password:
#   sudo bash create-mongo-user.sh [admin-user]        (default admin user: dutafirza-admin)
# The df18-app password is taken from MONGODB_URI in /opt/df18/shared/.env (generated during setup).
# Nothing is restarted; the existing dutafirza database and users are not touched.
set -euo pipefail

ENV_FILE=/opt/df18/shared/.env
ADMIN_USER="${1:-dutafirza-admin}"
URI="$(sed -n 's/^MONGODB_URI=//p' "$ENV_FILE" | tail -n 1 | sed 's/^"\(.*\)"$/\1/')"
APP_USER="$(printf '%s' "$URI" | sed -n 's#^mongodb://\([^:]*\):.*#\1#p')"
APP_PW="$(printf '%s' "$URI" | sed -n 's#^mongodb://[^:]*:\([^@]*\)@.*#\1#p')"
DB="$(printf '%s' "$URI" | sed -n 's#^mongodb://[^/]*/\([^?]*\).*#\1#p')"
[ "$APP_USER" = "df18-app" ] && [ "$DB" = "df18" ] && [ -n "$APP_PW" ] ||
  { echo "Unexpected MONGODB_URI in $ENV_FILE (expected mongodb://df18-app:<pw>@127.0.0.1:27017/df18?...)" >&2; exit 1; }

echo "MongoDB admin user: $ADMIN_USER (password prompt follows)"
# The df18-app password reaches mongosh through the environment, not the command line.
DF18_APP_PW="$APP_PW" mongosh --quiet "mongodb://127.0.0.1:27017/admin" -u "$ADMIN_USER" -p --authenticationDatabase admin --eval '
  const target = db.getSiblingDB("df18")
  const roles = [{ role: "readWrite", db: "df18" }, { role: "dbAdmin", db: "df18" }]
  if (target.getUser("df18-app")) {
    target.updateUser("df18-app", { pwd: process.env.DF18_APP_PW, roles })
    print("updated user df18-app on df18 (readWrite, dbAdmin)")
  } else {
    target.createUser({ user: "df18-app", pwd: process.env.DF18_APP_PW, roles })
    print("created user df18-app on df18 (readWrite, dbAdmin)")
  }
'
echo -n "login check as df18-app: "
DF18_URI="$URI" mongosh --quiet --nodb --eval 'print(connect(process.env.DF18_URI).runCommand({ ping: 1 }).ok === 1 ? "ok" : "FAILED")'
