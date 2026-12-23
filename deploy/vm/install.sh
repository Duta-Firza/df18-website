#!/usr/bin/env bash
# One-time and maintenance setup of df18 on the shared VM (dutafirza.com runs there too).
# Run as root from the uploaded deploy/vm folder or from /opt/df18/current/ops:
#
#   sudo bash install.sh system [--ssh-key FILE]   user df18, folders, systemd units, sudoers
#   sudo bash install.sh nginx <nginx-site.sh options>   write site zz-df18, nginx -t, graceful reload
#   sudo bash install.sh cert <cert-name> <host>...      Let's Encrypt certificate (webroot, no nginx edits)
#   sudo bash install.sh cert-dns <cert-name> <host>...  same, DNS-01 with hand-made TXT records, before
#                                                  the A records move (separate certbot dirs, see below)
#   sudo bash install.sh cert-dns-clean            delete that DNS-01 certificate once nginx no longer uses it
#   sudo bash install.sh timers                    start the job/geoip/backup timers (after the 1st deploy)
#   sudo bash install.sh guard                     check that dutafirza.com, mongod and nginx are fine
#
# Every step is idempotent and only touches df18-owned files; nothing of dutafirza is changed or
# restarted (nginx is only reloaded, gracefully, after `nginx -t` passes). Each step ends with `guard`.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
UNITS="$HERE/systemd"
[ -d "$UNITS" ] || UNITS="$HERE/../systemd"

BASE=/opt/df18
ACME_ROOT=/var/www/df18-acme
SITE_AVAILABLE=/etc/nginx/sites-available/zz-df18
SITE_ENABLED=/etc/nginx/sites-enabled/zz-df18
SUDOERS=/etc/sudoers.d/df18
# DNS-01 pre-go-live certificate. Its own certbot config/work/logs dirs, so certbot's lock is not the
# shared /etc/letsencrypt one: the issuance waits up to hours for the TXT records and must never block
# the dutafirza.com renewal (certbot.timer). It is not renewed; `cert` replaces it after go-live.
ACME_DNS_DIR=/etc/df18-acme-dns
ACME_DNS_STATE=/run/df18-acme-dns
ACME_DNS_UNIT=df18-cert-dns

log() { echo "[df18-install] $*"; }
fail() { echo "[df18-install] ERROR: $*" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || fail "run as root (sudo bash install.sh …)"

guard() {
  local s
  for s in dutafirza mongod nginx; do
    systemctl is-active --quiet "$s" || fail "guard: $s is not active"
  done
  curl -fsS -o /dev/null --max-time 20 https://dutafirza.com/ || fail "guard: https://dutafirza.com/ is not responding"
  log "guard ok: dutafirza, mongod and nginx active; https://dutafirza.com/ responds"
}

cmd_system() {
  local key=""
  while [ $# -gt 0 ]; do
    case "$1" in
      --ssh-key) key="$2"; shift 2 ;;
      *) fail "unknown option: $1" ;;
    esac
  done

  if ! id df18 >/dev/null 2>&1; then
    adduser --disabled-password --gecos "DF18 app" df18
    log "created user df18"
  fi

  install -d -m 755 -o df18 -g df18 "$BASE" "$BASE/releases"
  install -d -m 750 -o df18 -g df18 "$BASE/shared" "$BASE/shared/geoip"
  install -d -m 700 -o df18 -g df18 /var/backups/df18 /home/df18/.ssh
  install -d -m 755 "$ACME_ROOT"

  if [ -n "$key" ]; then
    [ -f "$key" ] || fail "ssh key file not found: $key"
    touch /home/df18/.ssh/authorized_keys
    if ! grep -qxF "$(cat "$key")" /home/df18/.ssh/authorized_keys; then
      cat "$key" >>/home/df18/.ssh/authorized_keys
      log "added CI public key to /home/df18/.ssh/authorized_keys"
    fi
    chown df18:df18 /home/df18/.ssh/authorized_keys
    chmod 600 /home/df18/.ssh/authorized_keys
  fi

  # systemd units: df18* files only.
  local f
  for f in "$UNITS"/df18*; do
    install -m 644 "$f" "/etc/systemd/system/$(basename "$f")"
  done
  systemctl daemon-reload
  systemctl enable df18-web.service df18-admin.service >/dev/null
  log "systemd units installed (df18-web/df18-admin enabled, not started)"

  # sudoers: validated before it is put in place — a broken sudoers file would lock out sudo.
  local tmp
  tmp="$(mktemp)"
  cat >"$tmp" <<'EOF'
# DF18 deploy (GitHub Actions → user df18): may restart the df18 app services, nothing else.
df18 ALL=(root) NOPASSWD: /usr/bin/systemctl restart df18-web.service df18-admin.service, /usr/bin/systemctl restart df18-web.service, /usr/bin/systemctl restart df18-admin.service
EOF
  visudo -cf "$tmp" >/dev/null || { rm -f "$tmp"; fail "sudoers validation failed"; }
  install -m 440 -o root -g root "$tmp" "$SUDOERS"
  rm -f "$tmp"
  visudo -c >/dev/null || fail "visudo -c reports a problem"
  log "sudoers installed: $SUDOERS"
  guard
}

cmd_nginx() {
  local tmp backup="" had_link=0
  tmp="$(mktemp)"
  bash "$HERE/nginx-site.sh" "$@" >"$tmp"
  [ -f "$SITE_AVAILABLE" ] && { backup="$(mktemp)"; cp -a "$SITE_AVAILABLE" "$backup"; }
  [ -L "$SITE_ENABLED" ] && had_link=1

  install -m 644 "$tmp" "$SITE_AVAILABLE"
  ln -sfn "$SITE_AVAILABLE" "$SITE_ENABLED"
  rm -f "$tmp"
  if ! nginx -t 2>&1; then
    if [ -n "$backup" ]; then
      cp -a "$backup" "$SITE_AVAILABLE"
    else
      rm -f "$SITE_AVAILABLE"
    fi
    [ "$had_link" -eq 1 ] || rm -f "$SITE_ENABLED"
    nginx -t >/dev/null 2>&1 || true
    fail "nginx -t failed: the previous df18 site was restored, nginx was NOT reloaded"
  fi
  [ -n "$backup" ] && rm -f "$backup"
  systemctl reload nginx
  log "nginx site $SITE_AVAILABLE installed and nginx reloaded (graceful)"
  guard
}

cmd_cert() {
  local name="${1:?usage: install.sh cert <cert-name> <host>...}"
  shift
  [ $# -gt 0 ] || fail "usage: install.sh cert <cert-name> <host>..."
  local ip host resolved args=()
  ip="$(curl -fsS -H 'Metadata-Flavor: Google' \
    http://metadata.google.internal/computeMetadata/v1/instance/network-interfaces/0/access-configs/0/external-ip)"
  for host in "$@"; do
    resolved="$(getent ahostsv4 "$host" | awk '{print $1; exit}')"
    [ "$resolved" = "$ip" ] || fail "$host resolves to '${resolved:-nothing}', not this VM ($ip): fix DNS first"
    args+=(-d "$host")
  done
  certbot certonly --webroot -w "$ACME_ROOT" --cert-name "$name" "${args[@]}" \
    --non-interactive --agree-tos --keep-until-expiring --expand \
    --deploy-hook "systemctl reload nginx"
  log "certificate $name ready (renewed by the existing certbot.timer)"
  guard
}

cmd_cert_dns() {
  local name="${1:?usage: install.sh cert-dns <cert-name> <host>...}"
  shift
  [ $# -gt 0 ] || fail "usage: install.sh cert-dns <cert-name> <host>..."
  systemctl is-active --quiet "$ACME_DNS_UNIT" &&
    fail "an issuance is already running: cat $ACME_DNS_STATE/records · journalctl -u $ACME_DNS_UNIT -f"
  [ -e "$ACME_DNS_DIR/config/live/$name/fullchain.pem" ] &&
    fail "$ACME_DNS_DIR/config/live/$name already exists (cert-dns-clean first to issue it again)"
  local host args=()
  for host in "$@"; do args+=(-d "$host"); done

  systemctl reset-failed "$ACME_DNS_UNIT" >/dev/null 2>&1 || true
  rm -rf "$ACME_DNS_STATE"
  install -d -m 700 "$ACME_DNS_STATE" "$ACME_DNS_DIR"
  # In df18.slice, so the waiting certbot (about 65 MB) counts against df18's memory, not dutafirza's.
  systemd-run --quiet --unit="$ACME_DNS_UNIT" --description="df18 DNS-01 certificate $name" \
    --slice=df18.slice --setenv=DF18_ACME_STATE="$ACME_DNS_STATE" \
    --setenv=DF18_ACME_WAIT="${DF18_ACME_WAIT:-259200}" \
    certbot certonly --config-dir "$ACME_DNS_DIR/config" --work-dir "$ACME_DNS_DIR/work" \
    --logs-dir "$ACME_DNS_DIR/logs" --manual --preferred-challenges dns \
    --manual-auth-hook "bash $HERE/acme-dns-hook.sh" --cert-name "$name" "${args[@]}" \
    --non-interactive --agree-tos --register-unsafely-without-email

  local count=0 i
  for i in $(seq 1 90); do
    count=0
    [ -f "$ACME_DNS_STATE/records" ] && count="$(wc -l <"$ACME_DNS_STATE/records")"
    [ "$count" -ge $# ] && break
    systemctl is-active --quiet "$ACME_DNS_UNIT" || break
    sleep 2
  done
  if [ "$count" -lt $# ]; then
    journalctl -u "$ACME_DNS_UNIT" -n 30 --no-pager >&2 || true
    fail "certbot did not hand out the DNS challenges (see above)"
  fi
  log "add these TXT records in the DNS panel (name, then value):"
  cat "$ACME_DNS_STATE/records"
  log "certbot waits in the background until every name server serves them, then Let's Encrypt validates"
  log "progress: cat $ACME_DNS_STATE/status · journalctl -u $ACME_DNS_UNIT -f"
  log "result: $ACME_DNS_DIR/config/live/$name → install.sh nginx … --cert $ACME_DNS_DIR/config/live/$name"
  guard
}

cmd_cert_dns_clean() {
  systemctl is-active --quiet "$ACME_DNS_UNIT" && fail "the DNS-01 issuance is still running"
  # nginx refuses to start with a missing certificate file, and dutafirza.com shares this nginx.
  if grep -rqsF "$ACME_DNS_DIR" /etc/nginx/; then
    fail "nginx still uses $ACME_DNS_DIR: switch the site first (install.sh nginx … --cert <name>)"
  fi
  rm -rf "$ACME_DNS_DIR" "$ACME_DNS_STATE"
  systemctl reset-failed "$ACME_DNS_UNIT" >/dev/null 2>&1 || true
  log "removed $ACME_DNS_DIR"
  guard
}

cmd_timers() {
  [ -e "$BASE/current/web/apps/web/server.js" ] || fail "no release is active yet: deploy first"
  local timers=()
  local t
  for t in /etc/systemd/system/df18-job-*.timer /etc/systemd/system/df18-geoip.timer /etc/systemd/system/df18-backup.timer; do
    timers+=("$(basename "$t")")
  done
  systemctl enable --now "${timers[@]}"
  systemctl list-timers --no-pager 'df18*'
  guard
}

case "${1:-}" in
  system) shift; cmd_system "$@" ;;
  nginx) shift; cmd_nginx "$@" ;;
  cert) shift; cmd_cert "$@" ;;
  cert-dns) shift; cmd_cert_dns "$@" ;;
  cert-dns-clean) cmd_cert_dns_clean ;;
  timers) shift; cmd_timers "$@" ;;
  guard) guard ;;
  *) sed -n '2,15p' "$0"; exit 2 ;;
esac
