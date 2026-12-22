# syntax=docker/dockerfile:1
# DibalikKode — Next.js (standalone) + Payload CMS

FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app

# ---------- dependensi ----------
FROM base AS deps
COPY package.json package-lock.json .npmrc ./
RUN --mount=type=cache,target=/root/.npm npm ci --foreground-scripts

# ---------- build ----------
FROM base AS builder
ARG NEXT_PUBLIC_SERVER_URL
ENV NEXT_PUBLIC_SERVER_URL=${NEXT_PUBLIC_SERVER_URL} \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Database tidak tersedia saat build: halaman dibangun kosong lalu disegarkan oleh docker/start.sh.
RUN npm run build

# ---------- runtime ----------
FROM base AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    MEDIA_DIR=/app/media

RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Font untuk gambar Open Graph dibaca dari node_modules saat runtime
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff ./node_modules/@fontsource/plus-jakarta-sans/files/
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/@fontsource/inter/files/inter-latin-400-normal.woff ./node_modules/@fontsource/inter/files/
COPY --chown=nextjs:nodejs docker/start.sh ./start.sh

RUN mkdir -p /app/media /app/.next/cache && chown -R nextjs:nodejs /app/media /app/.next

USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/robots.txt >/dev/null || exit 1

CMD ["./start.sh"]
