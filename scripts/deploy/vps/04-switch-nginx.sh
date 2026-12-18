#!/usr/bin/env bash
# Miqatona release - step 4 (only after step 3 passed). Switches upstream `miqatona_active`
# from the live port to the new release (both from ./slot.env).
# DRY RUN by default:
#   bash 04-switch-nginx.sh            # dry run, changes nothing
#   APPLY=1 bash 04-switch-nginx.sh    # backup, edit, nginx -t, reload, verify; auto-restore on any failure
# Containers are never stopped: the previous live container and Blue stay up for rollback.
set -euo pipefail
cd "$(dirname "$0")"
. ./common.sh
load_slot
FROM=$SRC_PORT; TO=$NEW_PORT; NEW=$NEW_NAME
cur=$(live_port); [ "$cur" = "$FROM" ] || fail "live port is now $cur, slot.env expects $FROM - rerun from step 1"
TS=$(date -u +%Y%m%dT%H%M%SZ)
mkdir -p /opt/miqatona/backups/nginx
BACKUP=/opt/miqatona/backups/nginx/miqatona.conf.before-$RELEASE-switch-$TS

[ "$(readlink -f "$ENABLED")" = "$(readlink -f "$CONF")" ] || fail "$ENABLED does not point to $CONF"
[ "$(docker inspect -f '{{.State.Health.Status}}' $NEW 2>/dev/null)" = healthy ] || fail "$NEW is not healthy"
[ "$(docker inspect -f '{{.RestartCount}}' $NEW)" = 0 ] || fail "$NEW has restarted - investigate first"
s=$(curl -s -m 30 http://127.0.0.1:$TO/holidays/eid-al-fitr | { grep -o 'class="ad-slot ' || true; } | wc -l)
[ "$s" -ge 3 ] || fail "$NEW does not serve ad slots on /holidays/eid-al-fitr ($s)"
h=$(curl -s -m 30 http://127.0.0.1:$TO/ | { grep -o 'class="ad-slot ' || true; } | wc -l)
[ "$h" = 0 ] || fail "homepage on $NEW has ad slots ($h)"

NEWCONF=$(mktemp); trap 'rm -f "$NEWCONF"' EXIT
python3 - "$CONF" "$NEWCONF" "$FROM" "$TO" "$RELEASE" <<'PY'
import re, sys
src, dst, a, b, rel = sys.argv[1:6]
lines = open(src).read().split("\n")
start = next((i for i, l in enumerate(lines) if re.match(r"\s*upstream\s+miqatona_active\s*\{", l)), None)
if start is None: sys.exit("upstream miqatona_active not found")
end = next(i for i in range(start, len(lines)) if lines[i].strip().startswith("}"))
hits = [i for i in range(start, end + 1) if re.search(r"\bserver\s+127\.0\.0\.1:%s\b" % a, lines[i])]
if len(hits) != 1: sys.exit("expected exactly 1 'server 127.0.0.1:%s' inside upstream miqatona_active, found %d" % (a, len(hits)))
others = [i for i in range(start, end + 1) if re.search(r"\bserver\s+\S+", lines[i]) and i not in hits and not lines[i].strip().startswith("#")]
if others: sys.exit("upstream has other active server lines - review manually")
i = hits[0]
lines[i] = re.sub(r"127\.0\.0\.1:%s\b" % a, "127.0.0.1:%s" % b, lines[i]).split("#")[0].rstrip() + " # %s ACTIVE (was %s)" % (rel, a)
open(dst, "w").write("\n".join(lines))
PY
echo "== change (current -> new):"; diff -u "$CONF" "$NEWCONF" || true
[ "$(diff -U0 "$CONF" "$NEWCONF" | grep -cE '^[-+][^-+]')" = 2 ] && [ "$(wc -l < "$CONF")" = "$(wc -l < "$NEWCONF")" ] || fail "diff is not exactly one changed line"

if [ "${APPLY:-0}" != 1 ]; then echo; echo "DRY RUN - nothing changed. To apply: APPLY=1 bash $0"; exit 0; fi

# ---------------- APPLY ----------------
SITE=${SITE:-https://miqatona.com}   # override only for local testing
# path expected-code   (codes taken from the step 3 parity run; same on every release so far)
ROUTES='/api/health 200
/ 200
/holidays 200
/holidays/ramadan 200
/holidays/eid-al-fitr 200
/date 200
/time-now/egypt 200
/imsakiya 200
/tools 200
/robots.txt 200
/sitemap.xml 200
/ads.txt 200
/date/not-a-date 404
/time-now/zz-not-a-country 404'

ORIG_SHA=$(sha256sum "$CONF" | cut -d' ' -f1)
rollback_cmd() { echo "  cp -p $BACKUP $CONF && nginx -t && systemctl reload nginx"; }
restore() {  # $1 = reason. Puts the backup back and reloads it; never stops a container.
  set +e
  echo; echo "!! $1"; echo "!! RESTORING original config from $BACKUP"
  cp -p "$BACKUP" "$CONF"
  if [ "$(sha256sum "$CONF" | cut -d' ' -f1)" != "$ORIG_SHA" ]; then
    echo "!! restored file hash differs from original - run manually:"; rollback_cmd; exit 2; fi
  if nginx -t && systemctl reload nginx; then
    sleep 3
    echo "restored and reloaded. upstream now:"; active_upstream
    echo "public /api/health -> $(curl -s -o /dev/null -m 20 -w '%{http_code}' $SITE/api/health)"
    echo "ROLLED BACK - production is on $FROM again. Backup kept: $BACKUP"
  else
    echo "!! RELOAD OF ORIGINAL CONFIG FAILED - nginx is still running its last loaded config. Check: systemctl status nginx"
    echo "!! manual rollback:"; rollback_cmd
  fi
  exit 1
}
active_upstream() {  # active server lines of upstream miqatona_active in the config nginx would load
  nginx -T 2>/dev/null | awk '/upstream[ \t]+miqatona_active[ \t]*\{/{f=1;next} f&&/\}/{f=0} f' | sed 's/#.*//' | grep -oE 'server[ \t]+[^ ;]+' || true
}
retry() {  # retry 3x, 5s apart: a single slow response should not trigger a rollback
  local n; for n in 1 2 3; do "$@" && return 0; [ $n -lt 3 ] && sleep 5; done; return 1
}
code_is() { local c; c=$(curl -s -o /dev/null -m 30 -w '%{http_code}' "$SITE$1"); LAST="$c"; [ "$c" = "$2" ]; }
health_ready() { LAST=$(curl -s -m 20 "$SITE/api/health" | grep -oE '"readiness":"[a-z]+"'); [ "$LAST" = '"readiness":"ready"' ]; }
slots_ok() { LAST=$(curl -s -m 30 "$SITE/holidays/eid-al-fitr" | { grep -o 'class="ad-slot ' || true; } | wc -l); [ "$LAST" -ge 3 ]; }

[ -e "$BACKUP" ] && fail "backup $BACKUP already exists - wait one second and rerun"
cp -p "$CONF" "$BACKUP"; echo "backup: $BACKUP"
[ "$(sha256sum "$BACKUP" | cut -d' ' -f1)" = "$ORIG_SHA" ] || fail "backup copy does not match original - nothing changed"
cat "$NEWCONF" > "$CONF"
if ! nginx -t; then cp -p "$BACKUP" "$CONF"; nginx -t || true; fail "nginx -t failed - original config restored, nothing reloaded"; fi
set +e
systemctl reload nginx || restore "systemctl reload nginx failed"
sleep 3

echo; echo "== post-switch verification"
up=$(active_upstream); echo "upstream miqatona_active: $(echo $up)"
[ "$(echo "$up" | grep -c "127.0.0.1:$TO")" = 1 ] && [ "$(echo "$up" | grep -c "127.0.0.1:$FROM")" = 0 ] && [ "$(echo "$up" | grep -c .)" = 1 ] \
  || restore "upstream does not point only to 127.0.0.1:$TO"
retry health_ready || restore "public /api/health not ready ($LAST)"; echo "OK   /api/health $LAST"
while read -r p exp; do
  retry code_is "$p" "$exp" || restore "public $p returned $LAST, expected $exp"
  echo "OK   $p -> $LAST"
done <<< "$ROUTES"
retry slots_ok || restore "public /holidays/eid-al-fitr has $LAST ad slots (need >= 3)"; echo "OK   /holidays/eid-al-fitr ad slots = $LAST"
echo "info: established nginx connections to :$TO = $(ss -Htn state established "( dport = :$TO )" 2>/dev/null | wc -l), to :$FROM = $(ss -Htn state established "( dport = :$FROM )" 2>/dev/null | wc -l)"
echo "info: $NEW $(docker inspect -f 'health={{.State.Health.Status}} restarts={{.RestartCount}}' $NEW)"

echo
echo "SWITCHED to $TO and verified. $FROM ($SRC_NAME) and Blue $BLUE_PORT are still running for rollback."
echo "backup: $BACKUP"
echo "ROLLBACK command:"; rollback_cmd
