#!/usr/bin/env bash
# Build a production release on the PC and package it for the VPS. Run from Git Bash:
#   bash scripts/deploy/prepare-release.sh
# Builds the image from the CURRENT COMMIT of main (clean tree required), with the public AdSense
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
# On main, or on a clean detached copy of origin/main (use that when the project folder has
# work in progress:  git worktree add --detach D:/MiqatonaDev/build-main origin/main ).
git fetch -q origin main 2>/dev/null || true
[ "$(git rev-parse --abbrev-ref HEAD)" = main ] || [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] \
  || fail "not on main (and HEAD is not origin/main)"
[ -z "$(git status --porcelain --untracked-files=no)" ] || fail "uncommitted changes - commit (or stash) first so the image matches a commit"
SHA=$(git rev-parse --short=7 HEAD)
RELEASE="main-$SHA"
TAG="miqatona-main:$SHA"
OUT="$OUT_BASE/$RELEASE/vps"
TAR="miqatona-$RELEASE.tar"
git fetch -q origin main 2>/dev/null && [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ] \
  && echo "NOTE: HEAD differs from origin/main - push first if this release should be on GitHub."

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

echo "== quick check: image has ads baked into prerendered HTML, homepage has none"
docker run --rm --entrypoint sh "$TAG" -c '
  cd /app/.next/server/app || exit 1
  f=$(grep -rl --include="*.html" "class=\"ad-slot " . | wc -l)
  d=$(grep -rl --include="*.html" "ad-slot-dev-preview" . | wc -l)
  o=$(grep -rhoE --include="*.html" "ca-pub-[0-9]+" . | grep -vc 5421885011942418)
  h=$(grep -o "class=\"ad-slot " index.html | wc -l)
  echo "pages with real ad slots: $f (expect >3000)  placeholders: $d  other publisher ids: $o  homepage slots: $h"
  [ "$f" -gt 3000 ] && [ "$d" = 0 ] && [ "$o" = 0 ] && [ "$h" = 0 ]' \
  || fail "ad check failed - do NOT deploy this image"

echo "== quick check: analytics is ON in prerendered HTML"
docker run --rm --entrypoint sh -e GA="$GA_MEASUREMENT_ID" "$TAG" -c '
  cd /app/.next/server/app || exit 1
  on=$(grep -rlE --include="*.html" "analytics[\\\"]*:\{[\\\"]*enabled[\\\"]*:true" . | wc -l)
  off=$(grep -rlE --include="*.html" "analytics[\\\"]*:\{[\\\"]*enabled[\\\"]*:false" . | wc -l)
  id=$(grep -rl --include="*.html" "$GA" . | wc -l)
  echo "pages with analytics on: $on  off: $off  containing $GA: $id"
  [ "$on" -gt 3000 ] && [ "$off" = 0 ]' \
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
