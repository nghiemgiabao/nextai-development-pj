FROM node:20-alpine AS builder

WORKDIR /app

COPY ./backend .
RUN yarn install --immutable --immutable-cache
RUN yarn cache clean --all

RUN yarn build:data-ingestion

FROM node:20-alpine AS production
ENV NODE_ENV=production
WORKDIR /app/backend

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/tsconfig.json ./tsconfig.json
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/proto ./proto

RUN mkdir -p /app/backend/uploads && chmod 755 /app/backend/uploads

ENV PORT=3004
ENV UPLOAD_DIR=/app/backend/uploads
EXPOSE 3004

EXPOSE 50054
