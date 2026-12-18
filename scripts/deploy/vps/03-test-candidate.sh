#!/usr/bin/env bash
# Miqatona release - step 3 on the VPS. Read-only tests of the new release (name/port from ./slot.env).
# Run IMMEDIATELY after step 2: section A must be the first page requests the container receives.
#   A) first HTTP response on eligible pages: real ad slots, correct publisher ID, no placeholders;
#      homepage and /about stay without ad slots
#   B) prerendered HTML inside the image (docker exec, read-only grep)
#   C) second responses
#   D) parity with the live container: status, canonical, robots, H1, JSON-LD count (titles are
#      reported as info only - releases may change them on purpose). About 30 light GET requests
#      to the live port, same as ordinary visitors. No load test.
#   E) health, restarts, fatal/error log lines; live container and Blue unchanged
set -uo pipefail
cd "$(dirname "$0")"
. ./common.sh
load_slot
N=http://127.0.0.1:$NEW_PORT; P=http://127.0.0.1:$SRC_PORT
NEW=$NEW_NAME; SRC=$SRC_NAME
PUB=ca-pub-5421885011942418
UA='Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 MiqatonaRC-Test/1.0'
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
fails=0

fetch() { curl -s -m 60 -A "$UA" -D "$TMP/h" -o "$TMP/b" "$1$2"; }
cache() { tr -d '\r' < "$TMP/h" | awk -F': ' 'tolower($1)=="x-nextjs-cache"{print $2}'; }
code()  { head -1 "$TMP/h" | awk '{print $2}'; }
cnt()   { grep -o "$1" "$TMP/b" | wc -l; }

# path  expected  (ads = eligible, >=3 real slots; none = must have 0 slots)
PAGES='/holidays/ramadan ads
/holidays/eid-al-fitr ads
/holidays/salary-day-saudi ads
/holidays ads
/date ads
/date/converter ads
/time-now ads
/time-now/egypt/cairo ads
/time-now/saudi-arabia/riyadh ads
/time-difference/egypt-cairo/sudan-port-sudan ads
/imsakiya ads
/tools/health/age-calculator ads
/ none
/about none'

echo "== A. FIRST response after container start ($(docker inspect -f 'started={{.State.StartedAt}} restarts={{.RestartCount}}' $NEW))"
while read -r p exp; do
  fetch $N "$p"
  c=$(code); x=$(cache); s=$(cnt 'class="ad-slot '); i=$(cnt 'class="adsbygoogle'); d=$(cnt 'ad-slot-dev-preview')
  pub=$(cnt "$PUB"); other=$(grep -oE 'ca-pub-[0-9]+' "$TMP/b" | grep -vc "$PUB")
  ok=PASS
  if [ "$exp" = ads ]; then { [ "$c" = 200 ] && [ "$s" -ge 3 ] && [ "$i" -ge 3 ] && [ "$d" = 0 ] && [ "$other" = 0 ]; } || ok=FAIL
  else { [ "$c" = 200 ] && [ "$s" = 0 ] && [ "$i" = 0 ] && [ "$d" = 0 ]; } || ok=FAIL; fi
  [ $ok = FAIL ] && fails=$((fails+1))
  printf '%-4s %-46s code=%s cache=%-5s slots=%s ins=%s devPlaceholder=%s pubId=%s otherPub=%s (expect %s)\n' $ok "$p" "$c" "${x:--}" "$s" "$i" "$d" "$pub" "$other" "$exp"
done <<< "$PAGES"

echo; echo "== B. Prerendered HTML inside the image (read-only)"
docker exec -i $NEW sh -s <<'EOF'
cd /app/.next/server/app || exit 1
echo "html_files=$(find . -name '*.html' | wc -l)"
echo "with_real_ad_slots=$(grep -rl --include='*.html' 'class="ad-slot ' . | wc -l)   (local build: 3245)"
echo "with_dev_placeholder=$(grep -rl --include='*.html' 'ad-slot-dev-preview' . | wc -l)   (expect 0)"
echo "ads_flags:"; grep -rhoE --include='*.html' 'enabled[\\"]*:(true|false),[\\"]*certifiedCmpEnabled[\\"]*:(true|false)' . | sed 's/[\\"]//g' | sort | uniq -c
echo "other_pub_ids=$(grep -rhoE --include='*.html' 'ca-pub-[0-9]+' . | grep -v 5421885011942418 | wc -l)   (expect 0)"
echo "homepage index.html slots=$(grep -o 'class="ad-slot ' index.html | wc -l) ins=$(grep -o 'class="adsbygoogle' index.html | wc -l)   (expect 0 0)"
EOF

echo; echo "== C. SECOND response"
while read -r p exp; do
  fetch $N "$p"; printf '     %-46s code=%s cache=%-5s slots=%s\n' "$p" "$(code)" "$(cache)" "$(cnt 'class="ad-slot ')"
done <<< "$PAGES"

echo; echo "== D. Parity with live container on $SRC_PORT (head fields; ad markup and clock digits may differ)"
PARITY='/
/holidays
/holidays/ramadan
/holidays/eid-al-adha
/holidays/country/saudi-arabia
/holidays/this-event-does-not-exist-zz
/date
/date/today
/date/2027/01/15
/date/hijri/1448/06/27
/date/not-a-date
/time-now/egypt
/time-now/saudi-arabia/riyadh
/time-now/zz-not-a-country
/time-difference/saudi-arabia-riyadh/egypt-cairo
/imsakiya
/tools
/tools/health/age-calculator
/robots.txt
/sitemap.xml
/ads.txt'
head5() {  # status|canonical|robots|h1-count|jsonld-count (titles are compared separately, informational)
  printf '%s|%s|%s|%s|%s' "$(code)" \
    "$(grep -oE '<link rel="canonical" href="[^"]*"' "$TMP/b" | head -1 | sed 's/.*href=//')" \
    "$(grep -oE '<meta name="robots" content="[^"]*"' "$TMP/b" | head -1 | sed 's/.*content=//')" \
    "$(grep -o '<h1' "$TMP/b" | wc -l)" "$(grep -o 'application/ld+json' "$TMP/b" | wc -l)"; }
same=0; diffc=0
while read -r p; do
  fetch $N "$p"; a=$(head5); ta=$(grep -oE '<title>[^<]*' "$TMP/b" | head -1 | sed 's/<title>//'); fetch $P "$p"; b=$(head5); tb=$(grep -oE '<title>[^<]*' "$TMP/b" | head -1 | sed 's/<title>//')
  [ "$ta" != "$tb" ] && { echo "TITLE-CHANGED (info) $p"; echo "     new  $NEW_PORT: $ta"; echo "     live $SRC_PORT: $tb"; }
  if [ "$a" = "$b" ]; then same=$((same+1)); echo "SAME $p  [$(cut -d'|' -f1 <<<"$a")]"
  else diffc=$((diffc+1)); echo "DIFF $p"; echo "     new  $NEW_PORT: $a"; echo "     live $SRC_PORT: $b"; fi
done <<< "$PARITY"
echo "parity: same=$same diff=$diffc (status, canonical, robots, H1 count, JSON-LD count; title changes are expected in this release and listed as info)"
[ "$diffc" -gt 0 ] && fails=$((fails+1))

echo; echo "== E. Health and logs"
curl -fsS -m 10 "$N/api/health" | grep -oE '"(readiness|version)":[^,]*|"memory":\{[^}]*\}' | tr '\n' ' '; echo
echo "new:    $(docker inspect -f 'status={{.State.Status}} health={{.State.Health.Status}} restarts={{.RestartCount}} oomKilled={{.State.OOMKilled}}' $NEW) $(docker stats --no-stream --format 'mem={{.MemUsage}}' $NEW)"
echo "new log: fatal=$(docker logs $NEW 2>&1 | grep -c 'FATAL ERROR') heapOOM=$(docker logs $NEW 2>&1 | grep -c 'heap out of memory') errorLines=$(docker logs $NEW 2>&1 | grep -ciE '⨯|unhandled|Error:')"
docker logs $NEW 2>&1 | grep -iE '⨯|unhandled|Error:' | sort | uniq -c | sort -rn | head -6
echo "source: $(docker inspect -f 'status={{.State.Status}} health={{.State.Health.Status}} restarts={{.RestartCount}}' $SRC)"
echo "blue:   $(docker ps --filter "publish=$BLUE_PORT" --format '{{.Names}} {{.Status}}')"
echo "nginx unchanged: $(sha256sum /etc/nginx/sites-available/miqatona.conf | cut -c1-16) vs before $(cut -c1-16 before-nginx.sha256 2>/dev/null)"
echo "host MemAvailable: $(awk '/MemAvailable/ {print int($2/1024)}' /proc/meminfo)MB"
echo; [ $fails = 0 ] && echo "RESULT: PASS (0 failed checks)" || echo "RESULT: $fails FAILED CHECK GROUP(S) - do not switch Nginx"
echo "STEP 3 DONE - send this whole output back."
