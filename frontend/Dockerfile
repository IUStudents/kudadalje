# syntax=docker/dockerfile:1

# ---- dependencies stage ----
FROM node:24-alpine AS deps
WORKDIR /app

# lefthook git hooks are pointless inside the image
ENV LEFTHOOK=0

COPY package.json package-lock.json ./
# drop the `prepare` hook installer; it needs git and isn't wanted in images
RUN --mount=type=cache,id=npm-frontend,target=/root/.npm \
    npm pkg delete scripts.prepare && npm ci --no-audit --no-fund --prefer-offline

# ---- build stage ----
FROM deps AS build
COPY . .
# Public browser configuration is compiled into both Vite bundles.
ARG VITE_CAMPUS_MAPS_ENABLED=false
ARG VITE_GOOGLE_MAPS_BROWSER_KEY
ARG VITE_GOOGLE_MAPS_MAP_ID
RUN npm run build

# ---- production dependencies stage ----
# Branch from deps so src/ edits reuse the pruned runtime node_modules layer
# and we avoid a second npm ci network install in the runtime stage.
FROM deps AS production-dependencies
RUN npm prune --omit=dev --ignore-scripts --no-audit --no-fund

# ---- runtime stage ----
FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

# SSR deps stay external in the Start build, so the runtime needs them too.
COPY --from=production-dependencies /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY server ./server

# drop root
USER node

EXPOSE 3000
CMD ["node", "server/index.mjs"]
