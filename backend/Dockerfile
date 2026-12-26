# syntax=docker/dockerfile:1
FROM node:24-alpine AS base
WORKDIR /app
RUN apk add --no-cache ca-certificates openssl

FROM base AS deps
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma/schema.prisma ./prisma/schema.prisma
# Only needed to evaluate Prisma config during generation; never contacts a DB.
# postinstall runs `prisma generate` into /app/src/generated/prisma once.
RUN --mount=type=cache,id=npm-backend,target=/root/.npm \
    DATABASE_URL=postgresql://build:build@localhost:5432/build \
    npm ci --no-audit --no-fund --prefer-offline

FROM deps AS build
COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
# tsconfig.build.json extends tsconfig.json and strictly typechecks src/.
# Guard: fail the build if the Prisma generated output bug comes back.
RUN npm run build && test ! -e dist/generated/prisma/enums.ts

# The migration tool keeps the pinned Prisma CLI, not a runtime npx download.
# Branch from deps so src/ edits never rebuild/re-export this image, and copy
# full prisma/ (migrations, seed, catalog) here so SQL changes never bust npm ci.
FROM deps AS migration
ENV NODE_ENV=production
COPY --chown=node:node prisma ./prisma
USER node
CMD ["npm", "run", "db:migrate"]

# Branch from deps so src/ edits reuse the pruned runtime node_modules layer.
FROM deps AS production-dependencies
RUN npm prune --omit=dev --ignore-scripts --no-audit --no-fund

FROM base AS runtime
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --from=production-dependencies --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=deps --chown=node:node /app/package.json ./package.json
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]