# syntax=docker/dockerfile:1
FROM node:26-alpine AS base
WORKDIR /app
COPY package.json package-lock.json ./

# ---- test: dev setup, runs the test suite (docker compose run --rm test) ----
FROM base AS test
ENV NODE_ENV=test
RUN npm ci --no-audit --no-fund
COPY . .
CMD ["npm", "test"]

# ---- app: production image (the default target) ----
FROM base AS app
ENV NODE_ENV=production \
    PORT=3000
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force
COPY app ./app
COPY config ./config
COPY public ./public
COPY server.js ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
    CMD wget -q -O /dev/null http://127.0.0.1:3000/healthz || exit 1
CMD ["node", "server.js"]
