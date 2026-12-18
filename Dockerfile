# syntax=docker/dockerfile:1.7

FROM node:20-bookworm-slim AS base

ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*

# -----------------------
# BUILD STAGE (FIXED)
# -----------------------
FROM base AS builder

ARG APP_VERSION=dev

ENV APP_VERSION=${APP_VERSION} \
    NEXT_TELEMETRY_DISABLED=1 \
    NEXT_OUTPUT_MODE=standalone

COPY package*.json ./

RUN npm ci

ENV NODE_ENV=production
COPY . .

# Public ads config for pages prerendered by `next build` (no secrets: the ca-pub ID is
# published in ads.txt; the other is a flag). Without them every prerendered page is built
# with ads disabled. Builder stage only; the runtime image still reads the container env.
# Release build: --build-arg ADSENSE_CLIENT_ID=ca-pub-5421885011942418
#                --build-arg GOOGLE_CERTIFIED_CMP_ENABLED=true
ARG ADSENSE_CLIENT_ID
ARG GOOGLE_CERTIFIED_CMP_ENABLED
# Same problem for the public runtime config (analytics, consent banner, service worker): it is
# serialized into every prerendered page, so without these the static pages ship with Google
# Analytics off (2026-12-18: 222 of 374 sampled pages, incl. all /tools and /date hubs).
# All public values (the GA ID is in every page's HTML). Passed by scripts/deploy/prepare-release.sh.
ARG ENABLE_ANALYTICS
ARG GA_MEASUREMENT_ID
ARG ENABLE_CONSENT_BANNER
ARG ENABLE_SW
# Caps next build workers (Next reads CIRCLE_NODE_TOTAL; workers = value - 1). Only memory/speed,
# never output. prepare-release passes 5: full parallelism crashed Docker Desktop (8 GB VM) twice.
ARG CIRCLE_NODE_TOTAL

RUN npm run build

# -----------------------
# RUNTIME STAGE
# -----------------------
FROM base AS runner

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000

WORKDIR /app

RUN groupadd --system --gid 1001 nodejs \
 && useradd --system --uid 1001 --gid nodejs nextjs \
 && mkdir -p /app/.next/cache \
 && chown -R nextjs:nodejs /app

# FIXED COPY SOURCE (builder now exists)
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

# -----------------------
# FIXED HEALTHCHECK (SAFE)
# -----------------------

HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
