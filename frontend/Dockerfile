# syntax=docker/dockerfile:1

# ---- build stage ----
FROM node:24-alpine AS build
WORKDIR /app

# lefthook git hooks are pointless inside the image
ENV LEFTHOOK=0

COPY package.json package-lock.json ./
# drop the `prepare` hook installer; it needs git and isn't wanted in images
RUN npm pkg delete scripts.prepare && npm ci

COPY . .
# Public browser configuration is compiled into both Vite bundles.
ARG VITE_CAMPUS_MAPS_ENABLED=false
# Demo accounts are enabled by local and staging compose/workflow builds; production passes false.
ARG VITE_SHOW_DEMO_ACCOUNTS=false
ARG VITE_GOOGLE_MAPS_BROWSER_KEY
ARG VITE_GOOGLE_MAPS_MAP_ID
RUN npm run build

# ---- runtime stage ----
FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
# SSR deps stay external in the Start build, so the runtime needs them too.
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

COPY --from=build /app/dist ./dist
COPY server ./server

# drop root
USER node

EXPOSE 3000
CMD ["node", "server/index.mjs"]
