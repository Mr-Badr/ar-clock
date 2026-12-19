#!/usr/bin/env bash
# Build a production release on the PC and package it for the VPS. Run from Git Bash:
#   bash scripts/deploy/prepare-release.sh
# Builds the image from GitHub main (only if its CI run is green), with the public AdSense
# and analytics build-args (without them, prerendered pages ship with ads / Google Analytics
# disabled - the 2026-12 revenue drop and the missing GA traffic on /tools, /holidays, /date hubs).
# Output folder (default D:/MiqatonaDev/releases/<release>/vps) holds everything to upload:
#   image tar, release.env, common.sh, 01-04 scripts, SHA256SUMS, COMMANDS.txt
# Nothing is pushed or sent anywhere. No secret is read: the runtime env is copied on the VPS from
# the live container by step 2.
set -euo pipefail
export MSYS_NO_PATHCONV=1   # Git Bash: do not rewrite /app paths passed to docker
ROOT=$(git rev-parse --show-toplevel); cd "$ROOT"

# Public values (they appear in every page's HTML). Never add secrets here.
ADSENSE_CLIENT_ID=ca-pub-5421885011942418
GOOGLE_CERTIFIED_CMP_ENABLED=true
# Public runtime config baked into prerendered pages - must match the live container (read them from
# a live page: see docs/ci-cd/production-blue-green-runbook.md, "Analytics values").
ENABLE_ANALYTICS=true
GA_MEASUREMENT_ID=G-N25LF6BM0K
ENABLE_CONSENT_BANNER=false
ENABLE_SW=false
OUT_BASE=${OUT_BASE:-D:/MiqatonaDev/releases}
# SSH target is kept out of this public repo: one line like  root@1.2.3.4  in ~/.miqatona-vps
VPS=$(tr -d "\r\n " < ~/.miqatona-vps 2>/dev/null || true); VPS=${VPS:-root@YOUR_VPS_IP}

fail() { echo "FAIL: $*"; exit 1; }
command -v docker >/dev/null || fail "docker not found"
case "$GA_MEASUREMENT_ID $ENABLE_CONSENT_BANNER $ENABLE_SW" in *PENDING*) fail "fill in the analytics values at the top of this script first";; esac
# Always builds what is on GitHub main, in a dedicated clean clone (LF line endings), so work in
# progress in the project folder can never end up in a release. Re-runs itself inside that clone.
REPO_URL=https://github.com/Mr-Badr/ar-clock.git
BUILD_DIR=${BUILD_DIR:-D:/MiqatonaDev/build-main}
if [ "${IN_BUILD_CLONE:-0}" != 1 ]; then
  echo "== clean copy of GitHub main in $BUILD_DIR"
  [ -d "$BUILD_DIR/.git" ] || git clone -q -c core.autocrlf=false "$REPO_URL" "$BUILD_DIR"
  git -C "$BUILD_DIR" config core.autocrlf false
  git -C "$BUILD_DIR" remote set-url origin "$REPO_URL"
  git -C "$BUILD_DIR" fetch -q origin main
  git -C "$BUILD_DIR" checkout -q -f -B main origin/main   # dedicated build clone: force is safe here
  git -C "$BUILD_DIR" clean -qfd -e node_modules
  echo "   at $(git -C "$BUILD_DIR" log --oneline -1)"
  IN_BUILD_CLONE=1 exec bash "$BUILD_DIR/scripts/deploy/prepare-release.sh" "$@"
fi
[ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] || fail "build clone is not at origin/main"

echo "== CI status of $(git rev-parse --short=7 HEAD) on GitHub"
CI=$(curl -fsS -m 30 "https://api.github.com/repos/Mr-Badr/ar-clock/actions/runs?head_sha=$(git rev-parse HEAD)&per_page=20" 2>/dev/null \
  | node -e 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>{const r=(JSON.parse(d).workflow_runs||[]).filter(x=>x.name==="CI Pipeline"&&x.event==="push");const x=r[0];console.log(x?(x.status==="completed"?x.conclusion:x.status):"none")})' || echo "unknown")
echo "   CI Pipeline: $CI"
if [ "$CI" != success ] && [ "${SKIP_CI_CHECK:-0}" != 1 ]; then
  case "$CI" in
    queued|in_progress|waiting|pending) fail "CI is still running - wait until it is green (GitHub > Actions), then rerun";;
    none) fail "no CI run for this commit yet - wait a minute after pushing, then rerun";;
    *) fail "CI is not green ($CI) - fix it and push again. (SKIP_CI_CHECK=1 only for an emergency fix)";;
  esac
fi
SHA=$(git rev-parse --short=7 HEAD)
RELEASE="main-$SHA"
TAG="miqatona-main:$SHA"
OUT="$OUT_BASE/$RELEASE/vps"
TAR="miqatona-$RELEASE.tar"

echo "== disk"
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/dev/storage-check.ps1 -RequireGB 15 \
  || fail "not enough disk space (see above) - clean up before building"

if docker image inspect "$TAG" >/dev/null 2>&1 && [ "${REBUILD:-0}" != 1 ]; then
  echo "== $TAG already built - reusing it (REBUILD=1 to build again)"
else
  echo "== build $TAG from $(git rev-parse HEAD)"
  docker build --platform linux/amd64 \
    --build-arg ADSENSE_CLIENT_ID=$ADSENSE_CLIENT_ID \
    --build-arg GOOGLE_CERTIFIED_CMP_ENABLED=$GOOGLE_CERTIFIED_CMP_ENABLED \
    --build-arg ENABLE_ANALYTICS=$ENABLE_ANALYTICS \
    --build-arg GA_MEASUREMENT_ID=$GA_MEASUREMENT_ID \
    --build-arg ENABLE_CONSENT_BANNER=$ENABLE_CONSENT_BANNER \
    --build-arg ENABLE_SW=$ENABLE_SW \
    --build-arg CIRCLE_NODE_TOTAL=${BUILD_WORKERS:-5} \
    --label org.opencontainers.image.revision="$(git rev-parse HEAD)" \
    -t "$TAG" .
fi

echo "== quick check: every real content page has ads baked in, homepage and legal pages have none"
# Real pages only: names with [..] are fallback shells for params rendered on first visit.
# NO_ADS = pages that must not carry ads (homepage, legal, search, errors, embeds, author).
docker run --rm --entrypoint sh "$TAG" -c '
  cd /app/.next/server/app || exit 1
  NO_ADS="^\./(index|about|contact|disclaimer|editorial-policy|privacy|terms|search|offline|_not-found|_global-error)\.html$|^\./(author|embed)/|^\./imsakiya/u\.s\.-virgin-islands\.html$"
  find . -name "*.html" | grep -v "\[" > /tmp/real
  grep -vE "$NO_ADS" /tmp/real > /tmp/content
  missing=$(while read -r f; do grep -q "class=\"ad-slot " "$f" || echo "$f"; done < /tmp/content)
  leaked=$(grep -E "$NO_ADS" /tmp/real | while read -r f; do grep -q "class=\"ad-slot " "$f" && echo "$f"; done)
  d=$(grep -rl --include="*.html" "ad-slot-dev-preview" . | wc -l)
  o=$(grep -rhoE --include="*.html" "ca-pub-[0-9]+" . | grep -vc 5421885011942418)
  n=$(wc -l < /tmp/content)
  echo "content pages: $n   without ads: $(echo "$missing" | grep -c .)   ads on no-ads pages: $(echo "$leaked" | grep -c .)   placeholders: $d   other publisher ids: $o"
  [ -n "$missing" ] && echo "$missing" | head -20 | sed "s/^/  MISSING ADS  /"
  [ -n "$leaked" ] && echo "$leaked" | sed "s/^/  ADS ON NO-ADS PAGE  /"
  [ "$n" -gt 2000 ] && [ -z "$missing" ] && [ -z "$leaked" ] && [ "$d" = 0 ] && [ "$o" = 0 ]' \
  || fail "ad check failed - do NOT deploy this image"

echo "== quick check: analytics is ON in prerendered HTML"
docker run --rm --entrypoint sh -e GA="$GA_MEASUREMENT_ID" "$TAG" -c '
  cd /app/.next/server/app || exit 1
  on=$(grep -rlE --include="*.html" "analytics[\\\"]*:\{[\\\"]*enabled[\\\"]*:true" . | wc -l)
  off=$(grep -rlE --include="*.html" "analytics[\\\"]*:\{[\\\"]*enabled[\\\"]*:false" . | wc -l)
  id=$(grep -rl --include="*.html" "$GA" . | wc -l)
  echo "pages with analytics on: $on  off: $off  containing $GA: $id"
  [ "$on" -gt 2000 ] && [ "$off" = 0 ]' \
  || fail "analytics check failed - do NOT deploy this image"

echo "== save"
mkdir -p "$OUT"
docker save "$TAG" -o "$OUT/$TAR"
SIZE=$(stat -c %s "$OUT/$TAR")
TSHA=$(sha256sum "$OUT/$TAR" | cut -d' ' -f1)
ID=$(docker image inspect -f '{{.Id}}' "$TAG")

cat > "$OUT/release.env" <<EOF
# written by prepare-release.sh $(date -u +%FT%TZ) from commit $(git rev-parse HEAD)
RELEASE=$RELEASE
TAR=$TAR
EXP_SIZE=$SIZE
EXP_SHA=$TSHA
EXP_TAG=$TAG
EXP_ID=$ID
EOF
cp scripts/deploy/vps/common.sh scripts/deploy/vps/0*.sh scripts/deploy/vps/status.sh scripts/deploy/vps/check-pages.sh "$OUT/"
sed -i 's/\r$//' "$OUT"/*.sh "$OUT/release.env"
( cd "$OUT" && sha256sum common.sh 0*.sh status.sh check-pages.sh release.env "$TAR" > SHA256SUMS )

cat > "$OUT/COMMANDS.txt" <<EOF
RELEASE $RELEASE   image $TAG   $ID

1) PC - PowerShell (upload; ~1-3 min):
\$VPS='$VPS'
scp -r "$(cygpath -w "$OUT" 2>/dev/null || echo "$OUT")" "\${VPS}:~/miq-$RELEASE"

2) VPS - stop after any FAIL:
cd ~/miq-$RELEASE && sha256sum -c SHA256SUMS
bash 01-verify-load.sh
bash 02-start-candidate.sh && bash 03-test-candidate.sh
bash 04-switch-nginx.sh            # dry run: read the one-line change
APPLY=1 bash 04-switch-nginx.sh    # switch; restores itself if any check fails

Rollback: the exact command is printed at the end of step 4 (copy the backup back + reload nginx).
EOF

echo
echo "READY: $OUT"
ls -l "$OUT"
echo; cat "$OUT/COMMANDS.txt"
