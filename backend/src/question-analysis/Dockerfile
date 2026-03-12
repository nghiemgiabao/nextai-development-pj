FROM node:20-alpine AS builder

WORKDIR /app

COPY ./backend .
RUN yarn install --immutable --immutable-cache
RUN yarn cache clean --all

RUN yarn build:question-analysis

FROM node:20-alpine AS production
ENV NODE_ENV=production
WORKDIR /app/backend

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/tsconfig.json ./tsconfig.json
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/proto ./proto

ENV PORT=3003
EXPOSE 3003

#PORT gRPC
EXPOSE 50053