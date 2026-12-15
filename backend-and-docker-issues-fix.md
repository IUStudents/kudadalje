# Implementation follow-through — 2026-12-15

The prior branch tracker contained investigation only; implementation resumed from
Step 1. The original assessment below is preserved as historical context.

- [x] Step 1: Fastify bootstrap, `/health`, shutdown, matching `dist/main.js` output,
  generated client, and non-root runtime/migration Docker targets.
- [x] Step 2: Canonical healthy PostgreSQL 18/Redis services, internal DNS URLs,
  explicit required variables, authenticated Redis, and persistent named volumes.
- [x] Step 3: One-shot `prisma migrate deploy` before backend startup, actual
  database/cache readiness, local HTTP Caddy and host-Caddy profile preservation.
- [x] Step 4: Artifact references/SQL compared; file dispositions documented and
  legacy copies labeled rather than deleted.
- [x] Step 5: Deployment/env/validation contract recorded in
  `backend-docker-deployment.md`; backend typecheck/build and 9 tests pass, both
  images build, Compose profiles render, and isolated clean migrations, reruns,
  persistence, outage/recovery, and clean shutdown pass.

Clean-volume testing also exposed and repaired a duplicate primary-key definition
in the initial `user_degrees` migration, keeping Prisma's composite key. Existing
manual/baselined databases require review before accepting a changed migration
checksum; no real volumes were reset. Only disposable validation resources were
removed. Existing auth changes remain intact.

The follow-ups listed in the original implementation summary were completed in
the subsequent deployment-workflow/local-seeding implementation: a forward
`program_offerings` migration and SQL seed were added, and GitHub Actions now builds
and pins a separate migration image. Details and the migration/seed operating
procedure are in
`backend/ai/kudadalje-agent-docs/progress/deployment-workflows-and-local-seeding.md`.

---

## sessionId: session-261215-175850-144m

# Requirements

### Overview & Goals

Assess whether the repository-root `docker-compose.yml` can run the backend, PostgreSQL, and Redis given the current backend source layout, and identify backend-root/`backend/redis` files that are redundant or still needed. Produce a detailed Markdown implementation plan in the repository root.

### Scope

- Evaluate the active and commented Compose services, build context and expected files, networking, health checks, runtime variables, data persistence, and Prisma migration path.
- Classify `backend/redis` artifacts as required runtime configuration, useful documentation, duplicate/stale implementation, or SQL migration material.
- The root Compose content supplied with the issue has `frontend` and a local-only Caddy service active; `postgres`, `backend`, and `migrate` are commented out (Postgres lines 16–34, backend 56–87, migrate 89–109).
- The requested deliverable is a plan document; this plan does not authorize editing application or deployment files.

### Findings and acceptance criteria

- The commented backend build uses `context: ./backend` and expects `backend/Dockerfile`, which was not present in the backend root inventory.
- `backend/package.json` expects `src/main.ts` for dev/start scripts, but no `backend/src/main.ts` was found. The backend application bootstrap and `/health` endpoint therefore remain unverified/absent in the inspected tree.
- Runtime config requires `DATABASE_URL` and `REDIS_URL` (`backend/src/config/env.ts:3–20`); Redis and Prisma plugins connect directly using those values (`backend/src/plugins/redis.ts:10–25`, `backend/src/plugins/prisma.ts:11–21`).
- PostgreSQL and Redis need Compose services, named persistence, credentials, health checks, and backend health-based dependencies; the existing volume declaration `pgdata` alone does not start a database.
- `backend/redis/session-store.ts` duplicates a more complete integrated store at `backend/src/lib/session-store.ts`; the former is a likely stale standalone copy. `backend/redis/docker-compose.yml` is a separate Redis-only stack, not inherently redundant if it remains a documented standalone development option.
- `backend/redis/redis.conf` expresses persistence/no-eviction settings and is relevant if the main stack mounts it. `redis-schema.md` documents the key contract. `auth_tokens.sql` is PostgreSQL schema/function SQL despite its placement in the Redis directory, so it must be checked against Prisma migrations and usage before removal.

Acceptance means the Markdown plan clearly lists deployment blockers, proposed changes, file-by-file keep/consolidate/remove recommendations with rationale and confidence, dependencies/order, and AI-agent validation scenarios; it must call out unresolved facts instead of assuming files or behavior.

# Technical Design

### Current implementation

- The root Compose template builds frontend from `./frontend`, while the backend service template (lines 56–87) builds from `./backend` and has only a `DATABASE_URL` variable. It currently has no Redis URL, no active database/backend services, and no active migration runner.
- Compose references a PostgreSQL volume and defines logging anchors, but commented services do not execute. The backend image command, Dockerfile, health endpoint, and entrypoint are not established in the inspected root files.
- The backend is a Node 22+ ESM package (`backend/package.json:1–20`) with TypeScript build/start scripts and Prisma dependencies. Prisma schema and migrations live at `backend/prisma/`; Prisma CLI config is at `backend/prisma.config.ts`.
- `backend/src` follows config/contracts/lib/modules/plugins/types organization. Existing modules use Fastify plugins and repository/service/routes layers. The Redis and Prisma plugins obtain connection URLs from validated `app.env`.
- `backend/redis/docker-compose.yml` starts Redis 7 with a mounted config, password, loopback port publication, persistent `redis-data`, and a ping healthcheck. The root Compose should be authoritative for the full stack, but this file may remain useful for standalone Redis-only work.

### Proposed changes

Plan the implementation in dependency order: establish the missing backend bootstrap and production image contract; add PostgreSQL and Redis to root Compose with internal service DNS, required environment variables, durable volumes, healthchecks, and startup dependencies; configure backend build/runtime environment and health check; then implement a safe one-shot Prisma production migration flow before backend traffic. The eventual root Compose should be the canonical full-stack deployment path, with Redis-only compose retained only if its separate use case remains valid.

### File-level disposition to resolve in implementation

- `backend/redis/session-store.ts`: consolidate/remove only after confirming no imports or unique behavior; the implementation under `backend/src/lib/session-store.ts` includes auth-token fields and is the integrated path.
- `backend/redis/docker-compose.yml`: remove or retain as a separately documented Redis-only development utility; it is not needed by the full-stack root Compose.
- `backend/redis/redis.conf`: retain and mount from root Compose if its persistence and `noeviction` policy remain desired; otherwise move the Redis configuration into the canonical deployment area.
- `backend/redis/redis-schema.md`: retain as key-format/TTL documentation, updating its deployment commands to distinguish standalone Redis from the root stack.
- `backend/redis/auth_tokens.sql`: do not delete based on directory name; compare its objects with Prisma migrations and current code references first.
- `backend/schema.sql`: compare against `backend/prisma/schema.prisma` and migrations before classifying as duplicate or obsolete.
- Root Compose and `backend/package.json` / `backend/src/main.ts`: reconcile the actual startup command, build output, generated Prisma client, and health route before specifying a production image.

### Architecture

```mermaid
graph LR
  compose[Root Compose] --> api[Backend container]
  api -->|DATABASE_URL| pg[PostgreSQL service]
  api -->|REDIS_URL| redis[Redis service]
  migrate[One-shot Prisma migration] -->|DATABASE_URL| pg
  caddy[Local Caddy profile] --> api
  caddy --> frontend[Frontend service]
```

### Risks

- A missing `src/main.ts` and `Dockerfile` prevents asserting that the backend image can build or start; the deployment plan must include these gaps rather than treating source presence as deployability.
- Backend healthcheck targets `/health`, but no route was found in the inspected source. Confirm or implement it before enabling the service.
- Compose `.env` interpolation does not automatically configure container environments; explicitly pass required app variables. Database URLs constructed from credentials with reserved characters need URL-encoding or an explicit full URL.
- PostgreSQL readiness does not imply Prisma schema is current; use `prisma migrate deploy` and avoid `migrate dev` in deployment.
- Redis password behavior should be made explicit in both Redis server configuration and `REDIS_URL`; do not publish Redis beyond loopback when host access is needed.

# Validation

### Static and runtime validation

- Inspect backend source for imports/references to each candidate redundant file, compare SQL and Prisma migration objects, and inventory every root-level backend build/runtime file.
- Validate the final Compose model with deployment variables supplied, ensuring the intended profiles, service DNS names, ports, volume mounts, required-variable failures, and healthy dependency conditions render correctly.
- Build the backend image using the actual root-context-relative Dockerfile and confirm generated Prisma client/runtime assets are included.
- On a clean Compose volume, verify PostgreSQL and Redis health, run `prisma migrate deploy`, start the backend, and confirm `/health` plus database/Redis connectivity.
- Restart the stack and confirm database and Redis data persist; confirm the migration step is safe to rerun.

### Limits

The assessment is based on static project inspection. No commands, tests, builds, or Compose startup were run, consistent with the backend area instruction against running them unless explicitly requested.

# Delivery Steps

### Step 1: Resolve backend image and entry-point contract

The backend has a defined production build and start contract that matches its actual source tree.

- Add or confirm `backend/src/main.ts` to construct Fastify, register environment/database/Redis/session plugins and routes, expose `/health`, and listen on `0.0.0.0` at `PORT`.
- Define `backend/Dockerfile` for Node 22+, installing production dependencies and including compiled output, Prisma schema/config/migrations, and generated client as required by the package scripts.
- Ensure the configured container start command maps to `node dist/main.js` and handles shutdown cleanly.

### Step 2: Add PostgreSQL and Redis to the canonical Compose stack

The root Compose stack starts persistent, health-checked PostgreSQL and Redis services reachable by the backend over Compose DNS.

- Activate PostgreSQL with required credentials, named `pgdata`, and `pg_isready` healthcheck.
- Add Redis with password configuration, a named data volume, healthcheck, and the Redis settings currently expressed by `backend/redis/redis.conf` if retained.
- Configure the backend with in-network `DATABASE_URL` and `REDIS_URL`, required-variable checks, and `depends_on` conditions for healthy services.
- Keep database and Redis host port publication limited to local loopback only when host-side development access is needed.

### Step 3: Wire migration lifecycle and deployment health

A deployment applies pending Prisma migrations after PostgreSQL is healthy and verifies backend readiness through the configured health endpoint.

- Add a one-shot migration service or documented deployment command using `prisma migrate deploy` from the backend image.
- Sequence backend startup after successful migration and healthy PostgreSQL/Redis, without using `prisma migrate dev` in production.
- Align the backend healthcheck path and port with the actual Fastify listener and `/health` route.
- Preserve existing local Caddy and production host-Caddy profile behavior.

### Step 4: Classify backend Redis and root artifacts

Every backend-root and `backend/redis` file has a documented keep, consolidate, or remove recommendation backed by reference checks.

- Compare `backend/redis/session-store.ts` with `backend/src/lib/session-store.ts` and search imports to confirm the older copy can be retired safely.
- Decide whether the standalone `backend/redis/docker-compose.yml` remains a useful Redis-only workflow once root Compose owns the full deployment.
- Check whether `auth_tokens.sql` and `schema.sql` duplicate or diverge from Prisma schema/migrations before recommending deletion.
- Retain or relocate `redis.conf` and `redis-schema.md` according to the root Compose mounts and documented Redis contract.

### Step 5: Document deployment contract and validation

A repository-root Markdown plan records actionable deployment work, file dispositions, assumptions, and agent-verifiable acceptance scenarios.

- Document root `.env` inputs, service DNS URLs, health dependencies, persistence, and deployment/migration commands.
- Include file-by-file rationale and identify unresolved facts such as absent `src/main.ts`, Dockerfile, and health route.
- Validate the implementation plan against Compose rendering, image build, clean-volume migrations, service health, connectivity, and persistence scenarios.
