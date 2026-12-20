# Production Deploy Runbook

The one way to put new code on miqatona.com. Proven on 2026-12-18 (AdSense fix release) and
rehearsed end-to-end, including the slot rotation, in a local VPS simulation.

**Short version:** build on the PC with one command, upload one folder, run five commands on the VPS.
The new release starts next to the live one, is tested directly, and only then does Nginx switch.
The old one keeps running, so rollback is one command that takes about one second.

---

## 1. How production is laid out

| What | Where |
|---|---|
| Public traffic | host Nginx → upstream `miqatona_active` in `/etc/nginx/sites-available/miqatona.conf` |
| Release slots | `127.0.0.1:3030` and `127.0.0.1:3040`. Each release goes to the slot that is **not** live. |
| Emergency fallback | `miqatona-prod-blue` on `127.0.0.1:3010` (old build, never touched by the scripts) |
| Runtime env / secrets | only inside the running container on the VPS; step 2 copies them from the live container. They never exist on the PC, in Git, or in a file you upload. |
| Container names | `miqatona_main_<commit>`, e.g. `miqatona_main_5116e88` |
| Nginx backups | `/opt/miqatona/backups/nginx/miqatona.conf.before-<release>-switch-<time>` |

Ads **and Google Analytics** are **baked in at build time**. Every prerendered page carries a copy
of the public runtime config (AdSense ID, analytics on/off, GA ID), written when `next build` runs.
A production image must therefore be built with those values as build-args. `prepare-release.sh`
does this, and refuses to package an image where any prerendered page has ads or analytics off.
Without them:
- ads disappear on the first request after each restart (the 2026-12 revenue drop);
- Google Analytics never loads on static pages. On 2026-12-18 that was 222 of 374 sampled pages:
  all of `/tools`, almost all of `/holidays`, and the `/date` hubs. That is why those sections looked
  empty in GA while still earning.

### Analytics values

The public values at the top of `prepare-release.sh` must match the live container. To re-read them
from the live site (read-only, prints no secrets), open a page that was rendered at runtime:

```bash
curl -s https://miqatona.com/date/2025/12/13 | grep -oE 'G-[A-Z0-9]{6,12}' | sort -u
curl -s https://miqatona.com/date/2025/12/13 | grep -oE '(consentBannerEnabled|serviceWorkerEnabled)[\\"]*:(true|false)' | sort -u
```

The `FF_*` feature flags in `production.env` equal the code defaults in `src/lib/feature-flags.js`, so
they need no build-args. If you ever change one in `production.env`, add it as a build-arg too.

The scripts live in Git: [scripts/deploy/prepare-release.sh](../../scripts/deploy/prepare-release.sh)
(PC) and [scripts/deploy/vps/](../../scripts/deploy/vps/) (VPS).

### The VPS in detail (inventory of 2026-12-19)

Hetzner VPS, Ubuntu 24.04, 2 vCPU, 3.8 GB RAM + swap, one disk (40% used after the 2026-12-19
cleanup). Login: `ssh root@<vps-ip>` (IP in `~/.miqatona-vps` on the PC, never in Git).

**Containers** (`docker ps -a --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'`):

| Container | Role | Keep? |
|---|---|---|
| `miqatona_main_<commit>` ×2 | live release + rollback, on 3030/3040 | always exactly two |
| `miqatona-prod-blue` | emergency fallback on 3010, old build without the ads build-args | yes, until a release has run a week without restarts |
| `miqatona-prod-postgres` | production Postgres (geo DB). The app does **not** need it at runtime (it reads the geo snapshot); scripts and `ENABLE_LIVE_GEO_DB=true` do | yes, never remove |
| `docker-postgres-1` | old staging Postgres, backed up by cron every 6 h (`pg_backup.sh`) | yes for now |
| `miqatona-recovery-inspect` | exited; holds an inspection volume from the 2026-12-17 incident | stopped, harmless |

**Volumes** (never delete any of them without a backup): `production_miqatona_prod_db` (live DB
data), `production_pgdata-prod` (unused older DB volume), `docker_pgdata-staging`,
`miqatona-recovery-inspect-20261217`.

**Files on the VPS:**

| Path | What |
|---|---|
| `/opt/miqatona/env/production.env`, `staging.env` | env files (secrets: never `cat` them into chat; print keys only: `cut -d= -f1 file`) |
| `/opt/miqatona/backups/nginx/` | automatic Nginx backups made by step 04 |
| `/opt/miqatona/infra/docker/production/` | retired compose method, kept for reference only |
| `/opt/miqatona/releases/` | older release artefacts (~345 MB), safe to inspect, not used by the scripts |
| `~/miq-main-<commit>/` | one upload folder per release (image tar + scripts) |

**Nginx:** `/etc/nginx/sites-available/miqatona.conf` (upstream `miqatona_active` → the live slot).
The staging site is disabled (its certificate expired); re-enable with
`ln -s /etc/nginx/sites-available/staging.miqatona.com /etc/nginx/sites-enabled/ && nginx -t && systemctl reload nginx`.

**Scraper blocklist:** `/etc/nginx/conf.d/miqatona-blocklist.conf` (`deny <ip>;` lines, applied to
every site). Added 2026-12-20 for `35.208.110.3` and `35.209.123.236`. They are Google Cloud servers
(not Googlebot) using a fake "Chrome/131" user agent: 128k requests a day in 2-hour waves, never
loading JS, which caused CPU 105% and 24k slow (499) responses. After the block, CPU dropped to ~9%.
Find the next heavy hitter, then add a line and reload:

```bash
awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -rn | head -10   # requests per IP today
grep '^<ip> ' /var/log/nginx/access.log | awk -F'"' '{print $6}' | sort | uniq -c | sort -rn | head -3   # its user agent
nginx -t && systemctl reload nginx
```

Only block an IP that is not a search engine (check the user agent, and for "Googlebot" claims run
`host <ip>`: it must end in `googlebot.com`). Spread-out traffic (thousands of IPs) is not blocked
here. Undo: delete the line or the file, then `nginx -t && systemctl reload nginx`.

**TLS:** Let's Encrypt via certbot; the `certbot.timer` renews automatically. Certificate for
miqatona.com valid until 2027-01-31 (it renews ~30 days before). Check: `certbot certificates`.

**Firewall:** ufw allows only 22, 80, 443. The app ports listen on 127.0.0.1 only.

**Automatic jobs** (`systemctl list-timers | grep -E 'miqatona|certbot'`):

| Timer | What it does |
|---|---|
| `miqatona-disk-watch` | if disk ≥ 75%: runs maintenance; ≥ 85%: logs a warning |
| `miqatona-maintenance` | apt clean, Docker build cache > 7 days, dangling images, journal to 14 days / 200 MB |
| `miqatona-cleanup` | `/usr/local/sbin/miqatona-cleanup` (has `--dry-run`); checks the Nginx upstream first |
| `certbot.timer` | TLS renewal |
| `unattended-upgrades` | security updates (may set "reboot required", see §6 Reboot) |
| cron `pg_backup.sh` | Postgres dump every 6 h |

Logs: `docker logs --tail 200 <container>`, Nginx in `/var/log/nginx/` (rotated),
`journalctl -u <timer-name>`.

---

## 2. Deploy a new release

### One-time PC setup

Create `C:\Users\<you>\.miqatona-vps` containing one line, `root@<vps-ip>`. The IP is kept out of
this public repo.

### The whole routine

| # | Where | What | Time |
|---|---|---|---|
| 0 | PC | commit everything on `main` and `git push` | 1 min |
| 1 | GitHub | wait for **CI Pipeline** to go green (Actions tab) | ~15 min |
| 2 | PC | `bash scripts/deploy/prepare-release.sh` | ~12 min |
| 3 | PC | upload (two lines from `COMMANDS.txt`) | 1–3 min |
| 4 | VPS | five commands (Step C) | ~5 min |
| 5 | VPS | `bash check-pages.sh` | ~5 min |

No branches. CI runs on every push to `main`: lint, types, unit tests, holiday validation and a full
production build. A red CI means: fix, push again. Nothing reaches the VPS until CI is green.

### Step A: PC: build and package (~12 min)

In **Git Bash**, from anywhere in the project:

```bash
bash scripts/deploy/prepare-release.sh
```

It:
1. makes or refreshes a clean copy of **GitHub main** in `D:\MiqatonaDev\build-main`. Work in progress
   in your project folder is never part of a release;
2. **refuses to continue unless CI is green for that exact commit** (`SKIP_CI_CHECK=1` only for an
   emergency fix);
3. checks disk space, then builds `miqatona-main:<commit>` with the AdSense and analytics build-args
   (4 build workers, so Docker Desktop does not run out of memory);
4. verifies the image: every real content page has ad slots (homepage, legal pages and embeds have none), 0 placeholders, only our publisher
   ID, homepage 0 slots, and analytics on in every prerendered page;
5. saves the image, writes checksums and `release.env`;
6. prints the exact commands for the next steps, also saved as `COMMANDS.txt` in
   `D:\MiqatonaDev\releases\main-<commit>\vps\`.

### Step B: PC: upload (PowerShell, 1–3 min)

Copy the two lines from `COMMANDS.txt`. They look like this:

```powershell
$VPS='root@<vps-ip>'
scp -r "D:\MiqatonaDev\releases\main-<commit>\vps" "${VPS}:~/miq-main-<commit>"
```

### Step C: VPS: five commands, stop at the first `FAIL`

```bash
cd ~/miq-main-<commit> && sha256sum -c SHA256SUMS
bash 01-verify-load.sh                               # checks, picks the slot, loads the image
bash 02-start-candidate.sh && bash 03-test-candidate.sh   # start new release + test it directly
bash 04-switch-nginx.sh                              # DRY RUN: shows the one-line Nginx change
APPLY=1 bash 04-switch-nginx.sh                      # switch + verify; auto-restores on failure
```

What each step does:

| Step | Changes | Stops if |
|---|---|---|
| 01 | loads one image; writes `slot.env` | wrong size/checksum, low disk, target slot busy (tells you which old container to remove), < 1300 MB free RAM (warning) |
| 02 | starts the new container on the free slot, copying env, memory limits, security options and network from the live container | low RAM, image ID mismatch, not healthy in 180 s |
| 03 | nothing (read-only) | first-hit pages lack real ad slots, wrong publisher ID, homepage has ads, SEO head differs from live (status, canonical, robots, H1, JSON-LD), restarts, fatal logs |
| 04 dry | nothing | anything other than exactly one changed line |
| 04 apply | Nginx upstream (with backup) | `nginx -t` fails, or after reload: upstream, health, 14 routes or ad slots wrong. In every case it **restores the backup automatically**. |

Run 02 and 03 together: 03 must be the first thing to request pages from the new container,
so it sees real first requests.

Title changes are reported as `TITLE-CHANGED (info)`, not failures; releases change titles on purpose.

### Step D: after the switch

Watch it for an hour or two:

```bash
bash ~/miq-main-<commit>/status.sh
```

And once, a site-wide check: every sitemap section, page status, ad slots, analytics on/off
(about 5 min, read-only):

```bash
bash ~/miq-main-<commit>/check-pages.sh      # PER=0 for every URL (slow, off-peak)
```

Expect: non-200 = 0, no-ads = 0, analytics-on = all pages in every section.

In `status.sh`, look for: `LIVE` on the new port, `restarts=0 oom=false`, heap OOM lines 0, 5xx 0 in the last
1000 requests, eid-al-fitr ≥ 3 ad slots, homepage 0.

---

## 3. Rollback

Step 04 prints the exact rollback command at the end. Copy it and keep it. It looks like this:

```bash
cp -p /opt/miqatona/backups/nginx/miqatona.conf.before-<release>-switch-<time> /etc/nginx/sites-available/miqatona.conf && nginx -t && systemctl reload nginx
```

That brings back the previous container, which is still running. If you lost the command:

```bash
ls -t /opt/miqatona/backups/nginx/ | head -3     # newest backup first
```

Rollback works for as long as the previous container keeps running. Do not remove it until the
new release has run cleanly for at least a day.

---

## 4. Housekeeping before the next release

The slots alternate. If release N is live on 3040, release N+1 goes to 3030, where release N-1 still
sits. Step 01 stops and prints the exact command to remove that old container:

```
port 3030 is taken by: miqatona_main_xxxxxxx (..., Up 3 days (healthy))
This is an OLD release (not live). Remove it, then rerun step 1:  docker rm -f miqatona_main_xxxxxxx
```

That is the intended routine: one release live plus one rollback, never more.

RAM: the VPS has 3.7 GiB and each app container may use up to 1 GiB. Step 02 needs ≥ 1300 MB
available. If 01 warns about memory, stop a container that is not live and not the current rollback
(`docker stop <name>`; reversible with `docker start <name>`).

Old images and upload folders can go once their release is two generations old:

```bash
docker rmi miqatona-main:<old-commit>
rm -r ~/miq-main-<old-commit>
```

---

## 5. Current state (update after every deploy)

| | Container | Port | Image | Since |
|---|---|---|---|---|
| **Live** | `miqatona_main_081c314` | 3040 | `miqatona-main:081c314` (`99bf5a25…`): memory fix | 2026-12-19 16:37Z |
| Rollback | none: 920d09b was removed 2026-12-20 after 23 h with 0 restarts | | | |
| Fallback | `miqatona-prod-blue` | 3010 | old build, no ads build-args | **stopped** 2026-12-20 to free RAM; `docker start miqatona-prod-blue` |

The staging app (`docker-app-1`, port 3000) and `miqatona_rc_memory` (3020) were removed on
2026-12-19. The `miqatona_blue` / `miqatona_green` upstreams in `miqatona.conf` are unused leftovers;
Nginx never connects to them.

Next release goes to **3030** (free now). Step 02 copies settings from the live container, so it
does not need Blue.

Verified after the switch: step 03 PASS (start heap 125 MB vs 414 MB on the old live build),
parity 21/21, `check-pages.sh` 374/374 pages 200, ads on all eligible pages, analytics 374/374.

**Search traffic incident (2026-11-25 → 2026-12-16).** In Search Console → Settings → Crawl stats,
"server connectivity" failures were 10–38% of Googlebot requests a day, and the Nginx logs show
25–45% of Googlebot hits got 5xx (`connect() failed` to the crashing app). Indexed pages fell from
15.4k to 12.8k, and when Google's December core update finished (Dec 16–18), impressions fell from
~400k a day to ~15k. RPM stayed at ~10–12 MAD, so the revenue loss was traffic, not ads. Failures
have been ~0% since 2026-12-17. **Check Crawl stats → Host status weekly; it must stay green.**
Googlebot errors per day, read-only:

```bash
zcat -f /var/log/nginx/access.log* | grep -i googlebot | awk '{d=substr($4,2,11); t[d]++; if($9>=500) e[d]++} END{for(d in t) print d, "googlebot="t[d], "5xx="e[d]+0}' | sort -t/ -k3,3 -k2,2M -k1,1n
```

**Heap crashes and their fix (commit `5a3a82b`).** 920d09b and older builds crash with
"JavaScript heap out of memory" a day or more after they were built: date pages are prerendered in a
±370-day window around the build date, so an older build renders more pages live, and each live
render ran in a heap that already held four copies of the 20 MB holiday records (compiled into four
server chunks) and two of the geo catalog. 5a3a82b reads both files from disk once per process
(`src/lib/server-json-store.js`): server JS 123 → 38 MB, heap at start 245 → 121 MB, and in the
aged-build test below 1 crash → 0. Until it is live, check `status.sh` restarts daily.

## 6. Server care

### Memory test before a risky release (PC, optional)

The crashes only show on an *aged* build, so the test fakes the clock 2 days ahead with libfaketime
(`D:\MiqatonaDev\releases\faketime\Dockerfile` adds it to any image):

```bash
cd /d/MiqatonaDev/rc-ads-20261218-artifacts/scripts
docker build -t miqatona-diag:ft-<x> --build-arg BASE=miqatona-main:<commit> /d/MiqatonaDev/releases/faketime
EXTRA_ENV='-e LD_PRELOAD=/usr/lib/x86_64-linux-gnu/faketime/libfaketime.so.1 -e FAKETIME=+2d -e FAKETIME_DONT_FAKE_MONOTONIC=1 -e FAKETIME_NO_CACHE=1' \
  IDLE=30 CONC=16 bash curve-ft.sh miqatona-diag:ft-<x> <label> 512 pr-00 pr-01 pr-02 pr-03 pr-04 pr-05 pr-06 pr-07 pr-08
```

Pass = 0 container restarts and peak heap < 480 MB. Remove the `miqatona-diag:*` images afterwards.

### Reboot (when `/var/run/reboot-required` exists)

Unattended security updates sometimes need a reboot (§1 timers). Do it at a quiet hour (early morning Gulf
time), only when the live release is healthy:

```bash
cat /var/run/reboot-required 2>/dev/null; uptime
docker ps --format '{{.Names}}' | xargs -I{} docker inspect -f '{{.Name}} restart={{.HostConfig.RestartPolicy.Name}}' {}
```

Every container that must come back needs `restart=unless-stopped` or `always`. Fix one that says
`no` with `docker update --restart unless-stopped <name>`. Then:

```bash
reboot
# wait ~1 minute, ssh back in
docker ps --format 'table {{.Names}}\t{{.Status}}'   # live + rollback + postgres Up (healthy)
curl -sS -o /dev/null -w '%{http_code}\n' https://miqatona.com/   # 200
bash ~/miq-main-<commit>/status.sh
```

### Disk and cleanup

```bash
df -h /; docker system df
```

The timers keep the disk under 75%. Manual cleanup is only ever: old release containers
(`docker rm -f miqatona_main_<old>`), their images (`docker rmi miqatona-main:<old>`), and old upload
folders (`rm -r ~/miq-main-<old>`). Never `docker system prune -a --volumes`, never remove a volume.

### Troubleshooting

| Symptom | Look | Fix |
|---|---|---|
| Site 502/504 | `docker ps` (live container up?), `grep -A3 'upstream miqatona_active' /etc/nginx/sites-available/miqatona.conf` | `docker start <live>`; or roll back (§3) |
| Restarts climbing | `bash status.sh` (heap OOM count), `docker logs --tail 100 <live> \| grep -i heap` | deploy a fresh release; the memory fix above |
| Ads missing on pages | `bash check-pages.sh` | the image was built without the build-args: rebuild with `prepare-release.sh` |
| GA shows no visitors on a section | `check-pages.sh` analytics column | same as above |
| Disk ≥ 85% | `df -h /`, `docker system df` | cleanup list above |
| Certificate warning | `certbot certificates`, `systemctl status certbot.timer` | `certbot renew && systemctl reload nginx` |

## 7. Rules

- Build production images only with `prepare-release.sh`. A plain `docker build` ships without ads.
- Never edit the Nginx upstream by hand while a deploy is in progress; let 04 do it (backup, test,
  auto-restore).
- Never paste env values into chat, docs or Git. The scripts print env KEYS only.
- `Deploy Staging` in GitHub Actions is manual-only. It builds without the AdSense build-args and
  runs on the same VPS, so it competes for RAM. Do not use it to deploy production.
- Keep `scripts/deploy/vps/*.sh` LF line endings (`.gitattributes` enforces it).

---

## 8. Reference: OG-image Nginx block

OG-image URLs (`openGraph.images` / `twitter.images`) are crawled by Google and are slow to render,
so the live `location ~* /opengraph-image` block needs a long read timeout, no buffering and
`noindex`. If `/etc/nginx/snippets/proxy-common.conf` already sets the proxy timeouts, do not repeat
them in the same block: `nginx -t` fails on duplicates.

```nginx
location ~* /opengraph-image {
    proxy_pass http://miqatona_active;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-Host $host;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection $connection_upgrade;
    proxy_buffer_size 128k;
    proxy_buffers 8 128k;
    proxy_connect_timeout 10s;
    proxy_buffering off;
    proxy_request_buffering off;
    proxy_redirect off;
    gzip off;
    add_header X-Robots-Tag "noindex, nofollow, noarchive" always;
    proxy_read_timeout 120s;
    proxy_send_timeout 120s;
}
```

Check: `curl -sS -o /tmp/og.png https://miqatona.com/time-now/egypt/suez/opengraph-image && file /tmp/og.png`
→ PNG image, size > 0.

## 9. History

- 2026-05-14: old compose blue/green (3010/3020, `compose.blue.yml`/`compose.green.yml`, image
  promoted from `:staging`). Retired: the images were built without the AdSense build-args.
- 2026-12-18: AdSense fix live on 3030 via the 01–04 scripts. Scripts generalised (slot
  auto-detection, `release.env`/`slot.env`) and moved into the repo.
- 2026-12-19: VPS cleanup (old green/rc/staging containers and images removed, disk 77% → 40%,
  staging Nginx site disabled); heap-crash root cause found and fixed in `5a3a82b`; runbook
  extended with the VPS inventory, reboot and troubleshooting.
