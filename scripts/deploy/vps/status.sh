#!/usr/bin/env bash
# Read-only production status. Run on the VPS as root from any release folder:  bash status.sh
# Changes nothing. Prints no env values.
set -uo pipefail
CONF=/etc/nginx/sites-available/miqatona.conf
SITE=https://miqatona.com

live=$(nginx -T 2>/dev/null | awk '/upstream[ \t]+miqatona_active[ \t]*\{/{f=1;next} f&&/\}/{f=0} f' \
  | sed 's/#.*//' | grep -oE '127\.0\.0\.1:[0-9]+' | head -1 | cut -d: -f2)
name=$(docker ps --filter "publish=$live" --format '{{.Names}}' | head -1)

echo "== LIVE: port ${live:-?}  container ${name:-NONE}"
nginx -t 2>&1 | tail -1
grep -nE 'server[ \t]+127\.0\.0\.1:' "$CONF"

echo; echo "== Containers (miqatona)"
docker ps -a --filter name=miqatona --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}\t{{.Image}}'
for c in $(docker ps --filter name=miqatona --format '{{.Names}}'); do
  printf '%-28s %s\n' "$c" "$(docker inspect -f 'restarts={{.RestartCount}} oom={{.State.OOMKilled}} started={{.State.StartedAt}}' "$c")"
done
echo; docker stats --no-stream --format 'table {{.Name}}\t{{.MemUsage}}\t{{.CPUPerc}}'

if [ -n "$name" ]; then
  echo; echo "== Live app"
  curl -s -m 10 "http://127.0.0.1:$live/api/health" | grep -oE '"(readiness|version)":"[^"]*"|"memory":\{[^}]*\}' | tr '\n' ' '; echo
  echo "heap OOM lines (24h): $(docker logs --since 24h "$name" 2>&1 | grep -ciE 'heap out of memory|allocation failed')"
  echo "error lines (24h):    $(docker logs --since 24h "$name" 2>&1 | grep -c '"level":"error"\|level: .ERROR')"
fi

echo; echo "== Host"
free -m | head -3; df -h / | tail -1

echo; echo "== Traffic (nginx access log, today)"
log=/var/log/nginx/access.log
if [ -r "$log" ]; then
  awk '{print $9}' "$log" | grep -E '^[0-9]{3}$' | sort | uniq -c | sort -rn | head -8
  echo "5xx in last 1000 requests: $(tail -n 1000 "$log" | awk '$9 ~ /^5/' | wc -l)"
fi

echo; echo "== Public"
echo "health:       $(curl -s -m 20 $SITE/api/health | grep -oE '"readiness":"[a-z]+"')"
echo "eid-al-fitr:  $(curl -s -m 30 $SITE/holidays/eid-al-fitr | grep -o 'class="ad-slot ' | wc -l) ad slots (expect >= 3)"
echo "time-now:     $(curl -s -m 30 $SITE/time-now/egypt | grep -o 'class="ad-slot ' | wc -l) ad slots"
echo "homepage:     $(curl -s -m 30 $SITE/ | grep -o 'class="ad-slot ' | wc -l) ad slots (expect 0)"
echo "ads.txt:      $(curl -s -m 20 $SITE/ads.txt | head -1)"
