#!/usr/bin/env bash
# Miqatona release - step 1 on the VPS (run as root from the release folder, e.g. ~/miq-<release>).
# Verifies the archive, checks host resources, decides the slot (the new release goes to whichever
# of 3030/3040 is NOT live; the live container is the source of runtime settings and the rollback),
# loads the image only if every check passes, and inspects the live container WITHOUT printing
# secret values (env KEYS only). Writes ./slot.env for steps 2-4. Changes nothing except adding
# one image: no container, Nginx, volume or database is touched.
set -euo pipefail
cd "$(dirname "$0")"

MIN_DOCKER_FREE_GB=6             # image unpacks to ~2.7 GB
MIN_AVAIL_MB=1300                # same limit step 2 enforces; checked here so you learn it early
. ./common.sh
command -v python3 >/dev/null || fail "python3 not found"

echo "== 1. Archive"
size=$(stat -c %s "$TAR"); echo "size=$size (expected $EXP_SIZE)"
[ "$size" = "$EXP_SIZE" ] || fail "size mismatch - re-upload, do not load"
sha=$(sha256sum "$TAR" | cut -d' ' -f1); echo "sha256=$sha"
[ "$sha" = "$EXP_SHA" ] || fail "SHA256 mismatch - re-upload, do not load"
echo "archive OK"

echo; echo "== 2. Host resources"
free -m; echo "cpus=$(nproc)"
df -h / /var/lib/docker 2>/dev/null || df -h /
dpath=$(docker info -f "{{.DockerRootDir}}" 2>/dev/null); [ -d "$dpath" ] || dpath=/; dfree=$(df -BG --output=avail "$dpath" | tail -1 | tr -dc 0-9) || true
echo "docker disk free=${dfree}G (need >= ${MIN_DOCKER_FREE_GB}G)"
[ "${dfree:-0}" -ge "$MIN_DOCKER_FREE_GB" ] || fail "not enough disk for the image"

avail=$(awk '/MemAvailable/ {print int($2/1024)}' /proc/meminfo); echo "MemAvailable=${avail}MB (step 2 needs >= ${MIN_AVAIL_MB}MB)"
[ "$avail" -ge "$MIN_AVAIL_MB" ] || echo "WARNING: not enough free memory for step 2. Free some first, e.g. stop an old rollback container that is NOT live (docker ps; docker stop <name>)."

echo; echo "== 3. Slot"
resolve_slot
echo "live now:    127.0.0.1:$LIVE_PORT  ($SRC_NAME)  -> stays running as the rollback"
echo "new release: 127.0.0.1:$NEW_PORT  ($NEW_NAME, image $EXP_TAG)"
if ss -ltnH "sport = :$NEW_PORT" | grep -q .; then
  old=$(docker ps -a --filter "publish=$NEW_PORT" --format '{{.Names}} ({{.Image}}, {{.Status}})')
  echo "port $NEW_PORT is taken by: ${old:-a non-Docker process}"
  [ -n "$old" ] && echo "This is an OLD release (not live). Remove it, then rerun step 1:  docker rm -f ${old%% *}"
  fail "port $NEW_PORT is in use"
fi
echo "port $NEW_PORT free"
if docker ps -a --format '{{.Names}}' | grep -qx "$NEW_NAME"; then fail "a container named $NEW_NAME already exists"; fi
echo "name $NEW_NAME free"
write_slot; echo "slot.env written"

echo; echo "== 4. Snapshot before (./before-*.txt)"
docker ps -a --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}' | tee before-containers.txt
docker images --digests --format 'table {{.Repository}}:{{.Tag}}\t{{.ID}}\t{{.Size}}' > before-images.txt
docker volume ls > before-volumes.txt
cp "$CONF" before-nginx-miqatona.conf
sha256sum "$CONF" | tee before-nginx.sha256
echo "nginx upstream lines:"; grep -nE '127\.0\.0\.1:30[0-9]{2}' "$CONF" || true

echo; echo "== 5. Load image"
if docker image inspect "$EXP_TAG" >/dev/null 2>&1; then echo "tag already present, not reloading"; else docker load -i "$TAR"; fi
id=$(docker image inspect -f '{{.Id}}' "$EXP_TAG"); echo "id=$id"
[ "$id" = "$EXP_ID" ] || fail "image ID mismatch"
docker image inspect -f 'created={{.Created}} arch={{.Architecture}} user={{.Config.User}} cmd={{.Config.Cmd}} size={{.Size}}' "$EXP_TAG"
echo "image env KEYS:"; docker image inspect -f '{{range .Config.Env}}{{println .}}{{end}}' "$EXP_TAG" | cut -d= -f1 | grep -v '^$' | sort | tr '\n' ' '; echo
echo "image OK"

echo; echo "== 6. Source container $SRC_NAME (non-secret settings only)"
docker inspect "$SRC_NAME" >/dev/null 2>&1 || fail "$SRC_NAME not found"
docker inspect "$SRC_NAME" | python3 -c '
import json, sys
d = json.load(sys.stdin)[0]; hc = d.get("HostConfig") or {}; st = d.get("State") or {}; cfg = d.get("Config") or {}
print("image=%s status=%s health=%s restarts=%s oomKilled=%s startedAt=%s" % (cfg.get("Image"), st.get("Status"), (st.get("Health") or {}).get("Status"), d.get("RestartCount"), st.get("OOMKilled"), st.get("StartedAt")))
print("memory=%s memorySwap=%s nanoCpus=%s pidsLimit=%s init=%s readonlyRootfs=%s restart=%s" % (hc.get("Memory"), hc.get("MemorySwap"), hc.get("NanoCpus"), hc.get("PidsLimit"), hc.get("Init"), hc.get("ReadonlyRootfs"), (hc.get("RestartPolicy") or {}).get("Name")))
print("securityOpt=%s capAdd=%s capDrop=%s log=%s %s" % (hc.get("SecurityOpt"), hc.get("CapAdd"), hc.get("CapDrop"), (hc.get("LogConfig") or {}).get("Type"), (hc.get("LogConfig") or {}).get("Config")))
print("ports=%s" % json.dumps(hc.get("PortBindings")))
print("networks=%s" % " ".join(sorted(((d.get("NetworkSettings") or {}).get("Networks") or {}).keys())))
print("mounts=%d" % len(d.get("Mounts") or []))
env = cfg.get("Env") or []
print("env KEYS (%d): %s" % (len(env), " ".join(sorted(e.split("=",1)[0] for e in env))))
safe = ("NODE_ENV","NODE_OPTIONS","PORT","HOSTNAME","ENABLE_LIVE_GEO_DB","NEXT_TELEMETRY_DISABLED","GOOGLE_CERTIFIED_CMP_ENABLED","ENABLE_CONSENT_BANNER","ENABLE_ANALYTICS")
print("non-secret env values:"); [print("  " + e) for e in env if e.split("=",1)[0] in safe]
'
echo "source /api/health memory:"; curl -fsS -m 10 "http://127.0.0.1:$SRC_PORT/api/health" | grep -oE '"memory":\{[^}]*\}' || echo "(not reachable)"
echo "running app containers memory:"; docker stats --no-stream --format '{{.Name}} mem={{.MemUsage}} cpu={{.CPUPerc}}'
echo "blue on $BLUE_PORT: $(docker ps --filter "publish=$BLUE_PORT" --format '{{.Names}} {{.Status}}')"

echo; echo "STEP 1 DONE - send this whole output back."
