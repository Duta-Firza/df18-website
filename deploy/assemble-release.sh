#!/usr/bin/env bash
# Assembles the release shipped to the VM from a finished `pnpm build` and `pnpm build:tools`:
#   deploy/assemble-release.sh [out-dir] [release-id]      (default: dist/release, git HEAD)
#
#   web/    apps/web standalone server (+ .next/static and public)
#   admin/  apps/admin standalone server (+ .next/static and public)
#   tools/  migrate, seed, create-super-admin bundles + geoip-update.ts
#   ops/    VM scripts (activate, run-job, backup, install, nginx-site) + systemd units
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="${1:-$ROOT/dist/release}"
REL="${2:-$(git -C "$ROOT" rev-parse HEAD 2>/dev/null || date -u +%Y%m%d%H%M%S)}"

rm -rf "$OUT"
mkdir -p "$OUT"
for app in web admin; do
  src="$ROOT/apps/$app"
  [ -f "$src/.next/standalone/apps/$app/server.js" ] || { echo "missing standalone build of $app (run pnpm build)" >&2; exit 1; }
  cp -a "$src/.next/standalone" "$OUT/$app"
  mkdir -p "$OUT/$app/apps/$app/.next"
  cp -a "$src/.next/static" "$OUT/$app/apps/$app/.next/static"
  if [ -d "$src/public" ]; then cp -a "$src/public" "$OUT/$app/apps/$app/public"; fi
done
[ -f "$ROOT/dist/tools/migrate.mjs" ] || { echo "missing dist/tools (run pnpm build:tools)" >&2; exit 1; }
cp -a "$ROOT/dist/tools" "$OUT/tools"
mkdir -p "$OUT/ops"
cp -a "$ROOT/deploy/vm/." "$OUT/ops/"
cp -a "$ROOT/deploy/systemd" "$OUT/ops/systemd"
cp -a "$ROOT/deploy/env.production.example" "$OUT/ops/"
chmod 755 "$OUT"/ops/*.sh

# Secrets never ship: Next copies .env files next to the standalone server when they exist.
find "$OUT" -name node_modules -prune -o \( -name '.env' -o -name '.env.*' \) -type f -print |
  while IFS= read -r f; do rm -f -- "$f"; done
echo "$REL" >"$OUT/RELEASE"
echo "release $REL → $OUT ($(du -sh "$OUT" | cut -f1))"
