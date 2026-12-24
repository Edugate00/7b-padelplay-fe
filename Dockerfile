FROM node:22-alpine AS base
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# ---------- Development ----------
FROM base AS dev

ARG VITE_NODE_ENV=development
ARG VITE_API_BASE_URL
ARG VITE_IMAGE_BASE_URL

ENV NODE_ENV=development \
    VITE_NODE_ENV=$VITE_NODE_ENV \
    VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_IMAGE_BASE_URL=$VITE_IMAGE_BASE_URL

COPY . .

EXPOSE 4010
CMD ["./node_modules/.bin/vite", "dev", "--host", "0.0.0.0", "--port", "4010"]

# ---------- Production Build ----------
FROM base AS builder

ARG VITE_NODE_ENV=production
ARG VITE_API_BASE_URL
ARG VITE_IMAGE_BASE_URL

ENV NODE_ENV=production \
    VITE_NODE_ENV=$VITE_NODE_ENV \
    VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_IMAGE_BASE_URL=$VITE_IMAGE_BASE_URL

COPY . .
RUN npm run build

# ---------- Production Runtime (TanStack Start SSR) ----------
FROM node:22-alpine AS prd
WORKDIR /app

ARG VITE_NODE_ENV=production
ARG VITE_API_BASE_URL
ARG VITE_IMAGE_BASE_URL

ENV NODE_ENV=production \
    VITE_NODE_ENV=$VITE_NODE_ENV \
    VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_IMAGE_BASE_URL=$VITE_IMAGE_BASE_URL

COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/vite.config.ts ./
COPY --from=builder /app/tsconfig.json ./
COPY --from=builder /app/public ./public

EXPOSE 4010
CMD ["./node_modules/.bin/vite", "preview", "--host", "0.0.0.0", "--port", "4010"]
