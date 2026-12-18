#!/usr/bin/env bash
# Miqatona release - step 2 on the VPS (only after step 1 passed).
# Starts the new release (name/port from ./slot.env) with the runtime environment, memory/swap,
# CPU/pids limits, security options, log settings and Docker network(s) of the LIVE container.
# The env is copied into a private temp file (mode 600, never printed, deleted on exit). The live
# container, Blue, Nginx, volumes and the database are not touched. Refuses to start if the host
# is short on memory, the port/name is taken, the source has mounts, or the image ID does not match.
# No HTTP request other than /api/health is sent, so step 3 sees true first requests.
set -euo pipefail
cd "$(dirname "$0")"

. ./common.sh
load_slot
MIN_AVAIL_MB=1300                # new container may use up to its 1 GiB limit
WAIT_MAX_S=180

command -v python3 >/dev/null || fail "python3 not found"

jget() {  # jget <container-or-image> <python expression over d/hc/cfg/st/ns>
  docker inspect "$1" | python3 -c '
import json, sys
d = json.load(sys.stdin)[0]; hc = d.get("HostConfig") or {}; cfg = d.get("Config") or {}
st = d.get("State") or {}; ns = d.get("NetworkSettings") or {}
v = eval(sys.argv[1])
if isinstance(v, bool): v = "true" if v else "false"
if isinstance(v, (list, tuple)): v = "\n".join(str(x) for x in v)
print("" if v is None else v)' "$2"
}

[ "$(jget "$EXP_TAG" 'd.get("Id","")')" = "$EXP_ID" ] || fail "image ID mismatch"
docker inspect "$SRC_NAME" >/dev/null 2>&1 || fail "$SRC_NAME not found"
[ "$(jget "$SRC_NAME" 'st.get("Status","")')" = "running" ] || fail "$SRC_NAME is not running"
if ss -ltnH "sport = :$NEW_PORT" | grep -q .; then fail "port $NEW_PORT in use"; fi
if docker ps -a --format '{{.Names}}' | grep -qx "$NEW_NAME"; then fail "container $NEW_NAME exists"; fi
[ "$(jget "$SRC_NAME" 'len(d.get("Mounts") or [])')" = "0" ] || fail "$SRC_NAME has mounts - review needed before copying"
avail=$(awk '/MemAvailable/ {print int($2/1024)}' /proc/meminfo)
swapfree=$(awk '/SwapFree/ {print int($2/1024)}' /proc/meminfo)
echo "host MemAvailable=${avail}MB SwapFree=${swapfree}MB (need MemAvailable >= ${MIN_AVAIL_MB}MB)"
[ "$avail" -ge "$MIN_AVAIL_MB" ] || fail "not enough free RAM - a third app container could starve production"

# Private copy of the source container's runtime env (values never printed).
umask 077
ENVF=$(mktemp)
trap 'rm -f "$ENVF"' EXIT
docker inspect "$SRC_NAME" | python3 -c '
import json, sys
env = (json.load(sys.stdin)[0].get("Config") or {}).get("Env") or []
skip = {"PATH", "NODE_VERSION", "YARN_VERSION", "HOSTNAME", "PORT"}
out = []
for e in env:
    k = e.split("=", 1)[0]
    if not k or k in skip: continue
    if "\n" in e: sys.exit("env value with newline cannot go in --env-file: " + k)
    out.append(e)
open(sys.argv[1], "w").write("\n".join(out) + "\n")
print("env keys copied:", len(out))' "$ENVF"
for k in ADSENSE_CLIENT_ID GOOGLE_CERTIFIED_CMP_ENABLED NODE_OPTIONS ENABLE_LIVE_GEO_DB; do
  grep -q "^$k=" "$ENVF" && echo "  present: $k" || echo "  MISSING: $k"
done

ARGS=(--name "$NEW_NAME" -p "127.0.0.1:$NEW_PORT:3000"
      --env-file "$ENVF" -e PORT=3000 -e HOSTNAME=0.0.0.0
      --label miqatona.role=candidate --label "miqatona.rc=$RELEASE")
rp=$(jget "$SRC_NAME" '(hc.get("RestartPolicy") or {}).get("Name") or "unless-stopped"'); ARGS+=(--restart "$rp")
mem=$(jget "$SRC_NAME" 'int(hc.get("Memory") or 0)');       [ "$mem" != "0" ] && ARGS+=(--memory "$mem")
swap=$(jget "$SRC_NAME" 'int(hc.get("MemorySwap") or 0)');  [ "$swap" != "0" ] && ARGS+=(--memory-swap "$swap")
cpus=$(jget "$SRC_NAME" '(hc.get("NanoCpus") or 0)/1e9');   [ "$cpus" != "0.0" ] && ARGS+=(--cpus "$cpus")
pids=$(jget "$SRC_NAME" 'int(hc.get("PidsLimit") or 0)');   [ "$pids" -gt 0 ] && ARGS+=(--pids-limit "$pids")
init=$(jget "$SRC_NAME" 'bool(hc.get("Init", False))');     [ "$init" = "true" ] && ARGS+=(--init)
ro=$(jget "$SRC_NAME" 'bool(hc.get("ReadonlyRootfs", False))'); [ "$ro" = "true" ] && ARGS+=(--read-only)
while IFS= read -r o; do [ -n "$o" ] && ARGS+=(--security-opt "$o"); done < <(jget "$SRC_NAME" 'hc.get("SecurityOpt") or []')
while IFS= read -r o; do [ -n "$o" ] && ARGS+=(--cap-add "$o"); done < <(jget "$SRC_NAME" 'hc.get("CapAdd") or []')
while IFS= read -r o; do [ -n "$o" ] && ARGS+=(--cap-drop "$o"); done < <(jget "$SRC_NAME" 'hc.get("CapDrop") or []')
logt=$(jget "$SRC_NAME" '(hc.get("LogConfig") or {}).get("Type") or "json-file"'); ARGS+=(--log-driver "$logt")
while IFS= read -r o; do [ -n "$o" ] && ARGS+=(--log-opt "$o"); done < <(jget "$SRC_NAME" '["%s=%s" % kv for kv in sorted(((hc.get("LogConfig") or {}).get("Config") or {}).items())]')
mapfile -t NETS < <(jget "$SRC_NAME" 'sorted((ns.get("Networks") or {}).keys())')
[ "${#NETS[@]}" -gt 0 ] && [ -n "${NETS[0]}" ] && ARGS+=(--network "${NETS[0]}")

echo "starting $NEW_NAME: restart=$rp memory=$mem swap=$swap cpus=$cpus pids=$pids init=$init readonly=$ro log=$logt networks=${NETS[*]:-default}"
docker run -d "${ARGS[@]}" "$EXP_TAG"
for n in "${NETS[@]:1}"; do [ -n "$n" ] && docker network connect "$n" "$NEW_NAME"; done

echo "waiting for Docker health (max ${WAIT_MAX_S}s)"
ok=no
for i in $(seq 1 $((WAIT_MAX_S/5))); do
  s=$(jget "$NEW_NAME" 'st.get("Status","")')
  [ "$s" != "running" ] && { docker logs --tail 50 "$NEW_NAME" 2>&1; fail "candidate stopped ($s)"; }
  [ "$(jget "$NEW_NAME" '(st.get("Health") or {}).get("Status","")')" = "healthy" ] && { ok=yes; break; }
  sleep 5
done
echo "new: status=$(jget "$NEW_NAME" 'st.get("Status","")') health=$(jget "$NEW_NAME" '(st.get("Health") or {}).get("Status","none")') restarts=$(jget "$NEW_NAME" 'd.get("RestartCount",0)') image=$(jget "$NEW_NAME" 'd.get("Image","")')"
[ "$ok" = yes ] || { docker logs --tail 50 "$NEW_NAME" 2>&1; fail "not healthy within ${WAIT_MAX_S}s (container left running for inspection)"; }
curl -fsS -m 10 "http://127.0.0.1:$NEW_PORT/api/health" | grep -oE '"(ok|readiness|version)":[^,]*|"memory":\{[^}]*\}' || fail "health not reachable on 127.0.0.1:$NEW_PORT"

echo; echo "settings parity (new vs source; values of env never shown):"
for f in 'hc.get("Memory")' 'hc.get("MemorySwap")' 'hc.get("NanoCpus")' 'hc.get("PidsLimit")' 'hc.get("Init")' 'hc.get("SecurityOpt")' '(hc.get("LogConfig") or {}).get("Config")' '(hc.get("RestartPolicy") or {}).get("Name")' 'sorted((ns.get("Networks") or {}).keys())' 'sorted(e.split("=",1)[0] for e in (cfg.get("Env") or []))'; do
  a=$(jget "$SRC_NAME" "$f" | tr '\n' ' '); b=$(jget "$NEW_NAME" "$f" | tr '\n' ' ')
  [ "$a" = "$b" ] && echo "  SAME  $f" || echo "  DIFF  $f"
done
echo "env VALUE parity (hash compare only):"
cmpenv() { docker inspect "$1" | python3 -c '
import json, sys, hashlib
env = sorted(e for e in (json.load(sys.stdin)[0].get("Config") or {}).get("Env") or [] if e.split("=",1)[0] not in {"HOSTNAME"})
print(hashlib.sha256("\n".join(env).encode()).hexdigest()[:16])'; }
[ "$(cmpenv "$SRC_NAME")" = "$(cmpenv "$NEW_NAME")" ] && echo "  SAME env values" || echo "  DIFF env values (check keys above)"

echo; echo "new log (last 15):"; docker logs --tail 15 "$NEW_NAME" 2>&1
echo "source still: $(docker inspect -f 'status={{.State.Status}} restarts={{.RestartCount}}' "$SRC_NAME")"
echo "blue still: $(docker ps --filter "publish=$BLUE_PORT" --format '{{.Names}} {{.Status}}')"
echo "host MemAvailable now: $(awk '/MemAvailable/ {print int($2/1024)}' /proc/meminfo)MB"
echo; echo "STEP 2 DONE - run step 3 NEXT, before anything else requests pages from port $NEW_PORT."
