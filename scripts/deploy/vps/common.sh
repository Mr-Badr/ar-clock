# Shared settings for the VPS release steps. Sourced by 01-04; never run directly.
#
# release.env (written by scripts/deploy/prepare-release.sh on the PC) describes the image:
#   RELEASE  TAR  EXP_SIZE  EXP_SHA  EXP_TAG  EXP_ID
# slot.env (written by step 1 on the VPS) fixes where it runs, so steps 2-4 always agree:
#   LIVE_PORT/SRC_PORT  SRC_NAME  NEW_PORT  NEW_NAME
#
# Slots: production alternates between 127.0.0.1:3030 and 127.0.0.1:3040. The new release
# always goes to the slot that is NOT live; the live one stays running as the instant rollback.
# Blue (3010) is the long-term emergency fallback and is never touched.

SLOT_A=3030
SLOT_B=3040
BLUE_PORT=3010
CONF=/etc/nginx/sites-available/miqatona.conf
ENABLED=/etc/nginx/sites-enabled/miqatona.conf

fail() { echo "FAIL: $*"; exit 1; }

[ -f ./release.env ] || fail "release.env not found next to the scripts"
. ./release.env
for v in RELEASE TAR EXP_SIZE EXP_SHA EXP_TAG EXP_ID; do
  [ -n "${!v:-}" ] || fail "release.env: $v is empty"
done

# Port the live upstream `miqatona_active` points to (first active, non-comment server line).
live_port() {
  nginx -T 2>/dev/null | awk '/upstream[ \t]+miqatona_active[ \t]*\{/{f=1;next} f&&/\}/{f=0} f' \
    | sed 's/#.*//' | grep -oE 'server[ \t]+127\.0\.0\.1:[0-9]+' | grep -oE '[0-9]+$' | head -1
}

resolve_slot() {  # called by step 1 only
  LIVE_PORT=$(live_port)
  [ -n "$LIVE_PORT" ] || fail "could not read the live port from upstream miqatona_active (nginx -T)"
  SRC_PORT=$LIVE_PORT
  SRC_NAME=$(docker ps --filter "publish=$LIVE_PORT" --format '{{.Names}}' | head -1)
  [ -n "$SRC_NAME" ] || fail "no running container publishes the live port $LIVE_PORT"
  if [ "$LIVE_PORT" = "$SLOT_A" ]; then NEW_PORT=$SLOT_B; else NEW_PORT=$SLOT_A; fi
  NEW_NAME="miqatona_${RELEASE//[^a-zA-Z0-9]/_}"
}

write_slot() {
  cat > ./slot.env <<EOF
# written by 01-verify-load.sh $(date -u +%FT%TZ) - do not edit by hand
LIVE_PORT=$LIVE_PORT
SRC_PORT=$SRC_PORT
SRC_NAME=$SRC_NAME
NEW_PORT=$NEW_PORT
NEW_NAME=$NEW_NAME
EOF
}

load_slot() {  # steps 2-4
  [ -f ./slot.env ] || fail "slot.env not found - run 01-verify-load.sh first"
  . ./slot.env
}
