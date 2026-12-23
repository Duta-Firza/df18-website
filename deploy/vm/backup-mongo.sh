#!/usr/bin/env bash
# Dumps the df18 database (only that database: the df18-app user can't read any other) and uploads
# it to the GCS bucket BACKUP_BUCKET through the S3-compatible XML API with the HMAC key from .env.
# Keeps the newest 3 dumps in /var/backups/df18. Run by df18-backup.service (user df18).
set -euo pipefail

ENV_FILE=/opt/df18/shared/.env
DIR=/var/backups/df18
KEEP_LOCAL=3

env_get() { sed -n "s/^$1=//p" "$ENV_FILE" | tail -n 1 | sed 's/^"\(.*\)"$/\1/'; }
URI="$(env_get MONGODB_URI)"
BUCKET="$(env_get BACKUP_BUCKET)"
KEY_ID="$(env_get S3_ACCESS_KEY_ID)"
KEY_SECRET="$(env_get S3_SECRET_ACCESS_KEY)"
[ -n "$URI" ] || { echo "MONGODB_URI is not set" >&2; exit 1; }

umask 077
mkdir -p "$DIR"
FILE="$DIR/df18-$(date -u +%Y%m%dT%H%M%SZ).archive.gz"
CONF="$(mktemp)"
trap 'rm -f "$CONF"' EXIT

# Credentials via config files, never on the command line (visible in ps).
printf 'uri: "%s"\n' "$URI" >"$CONF"
mongodump --config="$CONF" --archive="$FILE" --gzip --quiet
echo "dump: $FILE ($(du -h "$FILE" | cut -f1))"

if [ -n "$BUCKET" ] && [ -n "$KEY_ID" ] && [ -n "$KEY_SECRET" ]; then
  printf 'user = "%s:%s"\n' "$KEY_ID" "$KEY_SECRET" >"$CONF"
  curl -fsS --config "$CONF" --aws-sigv4 "aws:amz:auto:s3" \
    -H "x-amz-content-sha256: UNSIGNED-PAYLOAD" -H "Content-Type: application/gzip" \
    --upload-file "$FILE" "https://storage.googleapis.com/$BUCKET/mongo/$(basename "$FILE")"
  echo "uploaded: gs://$BUCKET/mongo/$(basename "$FILE")"
else
  echo "BACKUP_BUCKET or the HMAC key is not set: local copy only" >&2
fi

ls -1t "$DIR"/df18-*.archive.gz 2>/dev/null | tail -n +$((KEEP_LOCAL + 1)) | xargs -r rm -f --
