FROM node:20-alpine AS builder

WORKDIR /app

COPY ./backend .

RUN apk add --no-cache python3 make g++ libc6-compat

RUN yarn install --immutable --immutable-cache
RUN yarn cache clean --all

RUN yarn build:api

FROM node:20-alpine AS production
ENV NODE_ENV=production
WORKDIR /app/backend

COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/yarn.lock ./yarn.lock

RUN yarn install --production --frozen-lockfile

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/proto ./proto

RUN mkdir -p /app/backend/uploads && chmod 755 /app/backend/uploads

ENV PORT=3005
ENV UPLOAD_DIR=/app/backend/uploads
EXPOSE 3005
