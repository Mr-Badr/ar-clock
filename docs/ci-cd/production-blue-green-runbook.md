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
| **Live** | `miqatona_main_920d09b` | 3030 | `miqatona-main:920d09b` (`6e8f2254…`): geo catalog + city search, date/time-now/imsakiya/time-difference work | 2026-12-19 15:00Z |
| Rollback | `miqatona_main_efc21fa` | 3040 | `miqatona-main:efc21fa` | 2026-12-18 16:24Z |
| Fallback | `miqatona-prod-blue` | 3010 | old build | — |
| Stopped | `miqatona_rc_memory` (3020), `docker-app-1` staging (3000) | | `docker start <name>` brings them back | |

Next release goes to **3040**: step 01 asks to remove `miqatona_main_efc21fa` first.

Verified after the switch: step 03 PASS, `check-pages.sh` 374/374 pages 200, ads on all eligible
pages, analytics on 374/374.

**Known risk: heap crashes grow with build age.** The same image passes the local memory test on
the day it is built and crashes repeatedly a day later (2026-12-19: 5116e88 and efc21fa 8 crashes
each, fresh 920d09b 0). A fresh release resets it for about a day. Fix in progress; until then,
check `status.sh` restarts daily.

## 6. Rules

- Build production images only with `prepare-release.sh`. A plain `docker build` ships without ads.
- Never edit the Nginx upstream by hand while a deploy is in progress; let 04 do it (backup, test,
  auto-restore).
- Never paste env values into chat, docs or Git. The scripts print env KEYS only.
- `Deploy Staging` in GitHub Actions is manual-only. It builds without the AdSense build-args and
  runs on the same VPS, so it competes for RAM. Do not use it to deploy production.
- Keep `scripts/deploy/vps/*.sh` LF line endings (`.gitattributes` enforces it).

---

## 7. Reference: OG-image Nginx block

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

## 8. History

- 2026-05-14: old compose blue/green (3010/3020, `compose.blue.yml`/`compose.green.yml`, image
  promoted from `:staging`). Retired: the images were built without the AdSense build-args.
- 2026-12-18: AdSense fix live on 3030 via the 01–04 scripts. Scripts generalised (slot
  auto-detection, `release.env`/`slot.env`) and moved into the repo.
