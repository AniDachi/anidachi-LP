FROM node:22.23.1-bookworm-slim@sha256:6c74791e557ce11fc957704f6d4fe134a7bc8d6f5ca4403205b2966bd488f6b3 AS build
WORKDIR /app
ARG OVH_SITE_COMMIT
ARG SITE_URL=http://localhost:14305
ENV NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_SITE_URL=$SITE_URL NEXT_PUBLIC_ROBOTS_NOINDEX=true
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/web/package.json apps/web/package.json
COPY packages/protocol/package.json packages/protocol/package.json
RUN npm install --global pnpm@11.2.2 --no-audit --no-fund \
 && pnpm install --frozen-lockfile --filter @anidachi/web... --filter anidachi
COPY . .
WORKDIR /app/apps/web
# The preview imports extension sources, which share the website's React install.
# Only this build runs without external image access. Let the browser fetch
# the original URLs under the staging gateway's image policy.
# The OVH site has one process and a read-only release. Keep regenerated pages
# in Next's bounded memory cache so ISR never writes into .next/server/app.
RUN ln -s web/node_modules ../node_modules \
 && node --import tsx --test lib/anidachi-auth/ovh-device-push.test.ts lib/anidachi-auth/ovh-stripe.test.ts lib/ovh-catalog.test.ts \
 && printf '\nnextConfig.output = "standalone";\nnextConfig.images = { ...nextConfig.images, unoptimized: true };\nnextConfig.outputFileTracingRoot = "/app";\nnextConfig.experimental = { ...nextConfig.experimental, cpus: 2, webpackBuildWorker: true, isrFlushToDisk: false };\n' >> next.config.ts \
 && VERCEL_GIT_COMMIT_REF=staging VERCEL_GIT_COMMIT_SHA="$OVH_SITE_COMMIT" NODE_OPTIONS=--max-old-space-size=3072 ./node_modules/.bin/next build \
 && node -e 'require("node:assert/strict").equal(require("./.next/required-server-files.json").config.images.unoptimized, true)'

FROM node:22.23.1-bookworm-slim@sha256:6c74791e557ce11fc957704f6d4fe134a7bc8d6f5ca4403205b2966bd488f6b3
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=14305
COPY --from=build /app/apps/web/.next/standalone ./
COPY --from=build /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build /app/apps/web/public ./apps/web/public
# Archived sources can inherit a private umask. Keep root ownership and grant
# the unprivileged runtime just read/traverse on the packaged application.
RUN find /app -type d ! -perm -0005 -exec chmod go+rx {} + \
 && find /app -type f ! -perm -0004 -exec chmod go+r {} +
USER node
WORKDIR /app/apps/web
CMD ["node", "server.js"]
