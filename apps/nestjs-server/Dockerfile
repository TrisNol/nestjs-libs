FROM oven/bun:1.3.14 AS bun

FROM node:24.15.0-bookworm AS production-dependencies
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
ENV npm_config_nodedir=/usr/local
USER node
WORKDIR /home/node/app
COPY --chown=node:node dist/apps/nestjs-server/package.json dist/apps/nestjs-server/bun.lock ./
RUN bun install --frozen-lockfile --production && rm -rf /home/node/.bun/install/cache

FROM node:24.15.0-bookworm-slim AS runtime
ENV NODE_ENV=production
USER node
WORKDIR /home/node/app
COPY --from=production-dependencies --chown=node:node /home/node/app/node_modules ./node_modules
COPY --chown=node:node dist/apps/nestjs-server/ ./dist/
RUN test -f dist/main.js && mkdir data
WORKDIR /home/node/app/data
EXPOSE 3000
CMD ["node", "../dist/main.js"]