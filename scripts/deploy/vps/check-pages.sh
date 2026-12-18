#!/usr/bin/env bash
# Read-only site check: walks every sitemap and tests pages the way a visitor receives them.
# For each page: HTTP status, real ad slots, whether the Google Analytics config in the HTML is
# enabled, Next cache state, response time.
#   bash check-pages.sh                  # spread sample, up to 40 pages per sitemap (~500 requests)
#   PER=0 bash check-pages.sh            # every URL in every sitemap (thousands - slow, run off-peak)
#   SITE=http://127.0.0.1:3040 bash check-pages.sh   # test a container directly
# Requests are sequential with a short pause: no load test. Changes nothing. Full results: ./pages-*.tsv
set -uo pipefail
SITE=${SITE:-https://miqatona.com}
PER=${PER:-40}
DELAY=${DELAY:-0.3}
PUB=ca-pub-5421885011942418
UA='Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 MiqatonaCheck/1.0'
INDEXES='/sitemap.xml /tools/sitemap.xml /holidays/sitemap.xml /time-difference/sitemap.xml /time-now/sitemap.xml /imsakiya/sitemap.xml /date/sitemaps/static /date/sitemaps/countries /date/sitemaps/calendars /date/gregorian/sitemap.xml /date/hijri/sitemap.xml'
# pages that must NOT carry ads
NOADS='^/$|^/about|^/privacy|^/terms|^/contact|^/disclaimer|^/editorial-policy|^/author'
# key pages always checked, even if a sitemap misses them
ALWAYS='/date /date/today /date/today/hijri /date/today/gregorian /date/converter /date/gregorian-to-hijri /date/hijri-to-gregorian /date/hijri-months /date/calendar /date/calendar/hijri /date/country /holidays /time-now /imsakiya /tools /time-difference'
TS=$(date -u +%Y%m%dT%H%M%SZ); OUT=./pages-$TS.tsv
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT

locs() { grep -oE '<loc>[^<]+</loc>' | sed -E 's#</?loc>##g; s#^https?://[^/]+##; s#&amp;#\&#g'; }
sample() { if [ "$PER" = 0 ]; then cat; else awk -v n="$PER" '{a[NR]=$0} END{if(NR<=n){for(i=1;i<=NR;i++)print a[i]} else {for(i=0;i<n;i++)print a[int(i*NR/n)+1]}}'; fi; }

echo "== collecting URLs from $SITE"
: > "$TMP/urls"
for ix in $INDEXES; do
  curl -s -m 60 -A "$UA" "$SITE$ix" > "$TMP/sm"
  if grep -q '<sitemapindex' "$TMP/sm"; then          # nested index -> read each child sitemap
    : > "$TMP/child"
    for c in $(locs < "$TMP/sm"); do curl -s -m 60 -A "$UA" "$SITE$c" | locs >> "$TMP/child"; done
    n=$(wc -l < "$TMP/child"); sample < "$TMP/child" >> "$TMP/urls"
  else
    n=$(locs < "$TMP/sm" | wc -l); locs < "$TMP/sm" | sample >> "$TMP/urls"
  fi
  printf '  %-32s %6s URLs\n' "$ix" "$n"
  [ "$n" = 0 ] && echo "  !! $ix returned no URLs (status $(curl -s -o /dev/null -m 30 -w '%{http_code}' "$SITE$ix"))"
done
for p in $ALWAYS; do echo "$p" >> "$TMP/urls"; done
sort -u "$TMP/urls" -o "$TMP/urls"
total=$(wc -l < "$TMP/urls"); echo "== testing $total pages (about $(( total * 6 / 10 / 60 + 1 )) min)"

printf 'path\tstatus\tad_slots\tanalytics\tother_pub\tcache\tseconds\n' > "$OUT"
i=0
while read -r p; do
  i=$((i+1)); [ $((i % 50)) = 0 ] && echo "  $i/$total"
  r=$(curl -s -m 60 -A "$UA" -D "$TMP/h" -o "$TMP/b" -w '%{http_code} %{time_total}' "$SITE$p")
  code=${r% *}; t=${r#* }
  slots=$(grep -o 'class="ad-slot ' "$TMP/b" | wc -l)
  an=$(grep -oE 'analytics[\\"]*:\{[\\"]*enabled[\\"]*:(true|false)' "$TMP/b" | head -1 | grep -oE 'true|false'); an=${an:-none}
  other=$(grep -oE 'ca-pub-[0-9]+' "$TMP/b" | grep -vc "$PUB")
  cache=$(tr -d '\r' < "$TMP/h" | awk -F': ' 'tolower($1)=="x-nextjs-cache"{print $2}')
  printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$p" "$code" "$slots" "$an" "$other" "${cache:--}" "$t" >> "$OUT"
  sleep "$DELAY"
done < "$TMP/urls"

echo; echo "== summary by section   (full list: $OUT)"
printf "%-30s %6s %8s %8s %13s %7s\n" section pages non-200 no-ads analytics-on "slow>5s"
awk -F'\t' -v noads="$NOADS" 'NR>1{
  split($1,s,"/"); sec="/" s[2]; if (sec=="/date" && s[3]!="") sec=sec "/" (s[3] ~ /^[0-9]+$/ ? "<year>" : s[3]);
  n[sec]++; if($2!=200) bad[sec]++
  if($2==200 && $3==0 && $1 !~ noads) noad[sec]++
  if($4=="true") an[sec]++
  if($6+0>5) slow[sec]++ }
END{ for(k in n) printf "%-30s %6d %8d %8d %8d/%-4d %7d\n",k,n[k],bad[k],noad[k],an[k],n[k],slow[k] }' "$OUT" | sort
echo
echo "== problems"
awk -F'\t' 'NR>1 && $2!=200 {print "STATUS " $2 "  " $1}' "$OUT" | head -40
awk -F'\t' -v noads="$NOADS" 'NR>1 && $2==200 && $3==0 && $1 !~ noads {print "NO ADS  " $1}' "$OUT" | head -40
awk -F'\t' -v noads="$NOADS" 'NR>1 && $1 ~ noads && $3>0 {print "ADS ON NO-ADS PAGE  " $1}' "$OUT"
awk -F'\t' 'NR>1 && $5>0 {print "OTHER PUBLISHER ID  " $1}' "$OUT"
echo
echo "analytics enabled on $(awk -F'\t' 'NR>1 && $4=="true"' "$OUT" | wc -l) of $total pages, disabled on $(awk -F'\t' 'NR>1 && $4=="false"' "$OUT" | wc -l)"
echo "cache states: $(awk -F'\t' 'NR>1{print $6}' "$OUT" | sort | uniq -c | tr '\n' ' ')"
