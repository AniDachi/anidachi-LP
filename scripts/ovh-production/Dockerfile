FROM node:22.23.1-bookworm-slim@sha256:6c74791e557ce11fc957704f6d4fe134a7bc8d6f5ca4403205b2966bd488f6b3 AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/web/package.json apps/web/package.json
COPY packages/protocol/package.json packages/protocol/package.json
RUN npm install --global pnpm@11.2.2 --no-audit --no-fund \
 && pnpm install --frozen-lockfile --filter @anidachi/web... --filter anidachi
COPY . .
WORKDIR /app/apps/web
RUN echo "b9f85de95404a85b6250f1fd3fc9cc801854ac879b743708c3fd18b7341963c0  lib/anidachi-auth/stripe-env.ts" | sha256sum --check - \
 && echo "b28c92a83daa3af4f6db93c02b02e78906a405fd7e3b25104e6424757a34d783  lib/ovh-provider.ts" | sha256sum --check - \
 && echo "6ababa1ddc85cf6b5dd670d170ca648d24b4af5f87eec16c3da672fcf2431a4c  lib/transactional-email.ts" | sha256sum --check - \
 && echo "14f5f780c0067912547aebf0138317ce337b6350321cbb3f974ec07819f13e03  lib/anidachi-auth/oauth/google.ts" | sha256sum --check - \
 && echo "32ae808798bfb29e4f08aa5ec55ae8a2e86b83a4914c71ed189689fb290d243b  lib/anidachi-auth/oauth/discord.ts" | sha256sum --check - \
 && echo "4fa7e7bdafe7113abbd34619c4b62114e05a73ef654c53f010241a4e7dcf283b  lib/amplitude-server.ts" | sha256sum --check - \
 && echo "6f554e2d29d9b43ec8bf515998e761d397d9af3ceebcf7bb2821b4f506346351  lib/ovh-catalog.ts" | sha256sum --check - \
 && echo "560b64664e8e4fd0687f80c24a9fabc0df43d86bb9445140435e565f337220ce  lib/jikan.ts" | sha256sum --check - \
 && echo "fc318a9d469c636cc351318f6ceef55b6227cb0acd379af7a5cc6dc351c0fe62  lib/history-title-portraits.ts" | sha256sum --check - \
 && echo "744fe935b1ce4df1a6f024d81eb2095e8391011026b96f584ef25c9bbe1ed319  lib/hbomax-history-poster.ts" | sha256sum --check - \
 && echo "a7c31114dceaa92df38739517fe88d3e08b153d098a2ae7ba75685b2c11bb7b5  lib/prime-history-poster.ts" | sha256sum --check - \
 && ln -s web/node_modules ../node_modules \
 && node --import tsx --test lib/ovh-production.test.ts lib/amplitude-server.test.ts lib/hbomax-history-poster.test.ts lib/history-title-portraits.test.ts lib/prime-history-poster.test.ts lib/anidachi-auth/me-route-cost.test.ts lib/anidachi-auth/stripe-env.test.ts \
 && printf '\nnextConfig.output = "standalone";\nnextConfig.outputFileTracingRoot = "/app";\nnextConfig.images = { ...nextConfig.images, unoptimized: true };\nnextConfig.experimental = { ...nextConfig.experimental, cpus: 2, webpackBuildWorker: true, isrFlushToDisk: false };\n' >> next.config.ts
ENV ANIDACHI_WEB_TARGET=ovh-production ANIDACHI_SOURCE_REF=refs/heads/main ANIDACHI_RELEASE_GATE=on \
    NEXT_PUBLIC_SITE_URL=https://www.anidachi.app NEXT_PUBLIC_ROBOTS_NOINDEX=false NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:8080 \
    NEXT_FONT_GOOGLE_MOCKED_RESPONSES=/app/fonts/responses.json
RUN set -eu; key="$(cat /app/.public-amplitude)"; rm /app/.public-amplitude; test -n "$key"; NEXT_PUBLIC_AMPLITUDE_API_KEY="$key" NODE_OPTIONS=--max-old-space-size=3072 ./node_modules/.bin/next build
FROM node:22.23.1-bookworm-slim@sha256:6c74791e557ce11fc957704f6d4fe134a7bc8d6f5ca4403205b2966bd488f6b3
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=127.0.0.1 PORT=14305
COPY --from=build /app/apps/web/.next/standalone ./
COPY --from=build /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build /app/apps/web/public ./apps/web/public
COPY service_token.cjs /app/service_token.cjs
RUN echo "f5690c3d3fe899739411ece15978b4082b65e54149128c986182daf60d93b9ca  /app/service_token.cjs" | sha256sum --check - && chmod -R a+rX /app
USER node
WORKDIR /app/apps/web
CMD ["node","/app/service_token.cjs"]
