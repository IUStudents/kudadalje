# Backend and Docker deployment contract

## Status and scope

The original `backend-and-docker-issues-fix.md` was an assessment, not an
implementation: its branch tracker contained investigation entries only. This
implementation completes the deployment wiring in Steps 1–5 while preserving the
pre-existing authentication edits. Validation results are appended below after
execution; do not confuse a successful readiness probe with full API acceptance.

## Configuration

Copy repository-root `.env.example` to `.env`; do not commit real secrets. Generate
separate PostgreSQL and Redis passwords with `openssl rand -hex 32`, then update
both the raw password and its matching connection URL.

| Input | Contract |
| --- | --- |
| `POSTGRES_DB`, `POSTGRES_USER` | Default `kudadalje`; used to initialize a **new** PostgreSQL volume. |
| `POSTGRES_PASSWORD` | Required raw PostgreSQL password; changing it does not rotate an existing database user's password. |
| `DATABASE_URL` | Required complete URL, e.g. `postgresql://kudadalje:<encoded-password>@postgres:5432/kudadalje`. |
| `REDIS_PASSWORD` | Required raw Redis password; used for server authentication and authenticated health checks. |
| `REDIS_URL` | Required complete URL, e.g. `redis://:<encoded-password>@redis:6379`. |
| `SESSION_COOKIE_NAME` | Default `sid`; opaque session credentials are validated against Redis hashes, not signed using the public cookie name. |
| `SESSION_COOKIE_SECURE` | Local HTTP uses `false`; deployment explicitly enforces `true` for staging/production. |
| `SEED_TEST_USERS` | Defaults to `false`; set `true` locally to run the synthetic SQL seed. Staging requires a manual dispatch opt-in plus this flag; production refuses it. |
| `BACKEND_LOCAL_PORT`, `FRONTEND_LOCAL_PORT` | Default loopback-only host ports 3001 and 3000. |
| `LOG_LEVEL` | Default `info`. |
| `DOMAIN` | Local Caddy hostname, default `localhost`; host Caddy configuration remains externally managed. |
| `BACKEND_IMAGE`, `MIGRATION_IMAGE`, `FRONTEND_IMAGE` | Optional separate image tags; backend and migrator must be built from the same source revision. |

`DATABASE_URL` and `REDIS_URL` intentionally are not assembled from unescaped
passwords in Compose. Percent-encode reserved characters in URL components; the
raw server password must remain unchanged. `postgres` and `redis` are container
DNS names, **not** host loopback addresses. The root stack publishes no database
or Redis ports. Host-side development can use the independent Redis helper.
Optional QA model credentials are not needed by the existing registered modules
and are not forwarded or exposed to the frontend.

## Build, startup, and migrations

The package's production command is `node dist/main.js`. The build uses `src` as
its TypeScript root and compiles the generated Prisma client along with imported
application files. Docker's Node 22 image installs dependencies from the lockfile,
generates the Prisma client using a non-secret build-only URL (no database access),
and runs typecheck/build. The final runtime target excludes development dependencies
and runs as the non-root `node` user. Optional build-only peer dependencies
(Prisma CLI and TypeScript requested by `@prisma/client`) are also omitted from
the runtime rather than being retained by npm as optional peers. Their lockfile category is
`devOptional`: both development and optional dependencies must be omitted. A separate `migration` target retains the
pinned Prisma CLI, configuration, schema and migration history; no `npx` download
or `migrate dev` is used during deployment.

From the repository root:

```sh
cp .env.example .env                 # edit passwords and both connection URLs first
# Local direct access: frontend :3000, backend :3001, both loopback only.
docker compose up --build -d --wait --wait-timeout 120
# Local HTTP proxy and opt-in seed (set SEED_TEST_USERS=true in .env first):
docker compose --profile local up --build -d
# Production: set SESSION_COOKIE_SECURE=true and HTTPS host-Caddy settings first.
docker compose --profile prod up --build -d --wait --wait-timeout 120
```

PostgreSQL becomes healthy before the one-shot `migrate` service runs
`npm run db:migrate` (`prisma migrate deploy`). Backend startup requires successful
migration completion **and** healthy PostgreSQL/Redis. The migration service is
intentionally not hidden behind a tools profile: ordinary clean-stack startup
must apply migrations before serving traffic. The local-only seed service waits
for successful migrations and exits 0 after its idempotent SQL run. Do not use
Compose `--wait` with the full local profile: it expects every service to remain
running/healthy and reports the completed seed container as not running. After
startup, inspect `docker compose --profile local ps` and the frontend health URL.
Local Caddy waits for both app services. Production still does not start a
container Caddy; host Caddy owns TLS and proxies the established loopback app ports.

For controlled updates of an existing deployment:

```sh
docker compose build backend migrate
docker compose up -d --wait --wait-timeout 90 postgres redis
docker compose run --rm migrate       # abort deployment if this exits nonzero
docker compose up -d --wait --wait-timeout 90 backend
```

Pending migrations must be backward-compatible with the currently running backend;
otherwise schedule downtime. Keep migration and runtime image tags together in
external deployment tooling. If external CI previously assumed the migrator and
backend were the same image, update it to publish/select `MIGRATION_IMAGE` as well;
that external workflow was not part of this scoped change.

`GET /health` checks an actual PostgreSQL query and Redis PING. It returns 200
`{"status":"ok"}` or a non-sensitive 503 `{"status":"unavailable"}`. It does not
require authentication and bypasses the API rate limit. SIGTERM/SIGINT close Fastify,
Prisma and Redis; the shutdown deadline is shorter than Compose's grace period.

## Persistence and safety

- PostgreSQL 18 is required by native `uuidv7()` defaults. `pgdata` mounts at
  `/var/lib/postgresql`, matching PostgreSQL 18's versioned data-directory layout.
  **Do not reuse a pre-18 volume without a proper major-version upgrade.**
- Redis uses `redis-data:/data`, AOF `everysec`, periodic snapshots and the existing
  `noeviction` policy/256 MiB limit. AOF may lose the most recent second on a crash;
  this is not a backup. Take database backups separately.
- Ordinary `docker compose down` preserves named volumes. Never add `--volumes`
  to commands against a real environment unless deliberately deleting its data.
- A full-stack `.env` cannot be omitted even for frontend-only Compose rendering:
  required-variable checks reject missing backend/database credentials.
- The Redis-only helper uses a separate Compose project/volume. It is not a second
  entry point into the full stack's Redis data.

## Backend-root and Redis artifact disposition

| File / directory | Decision and evidence | Confidence |
| --- | --- | --- |
| `backend/package.json`, lockfile | Keep; authoritative reproducible dependency/start/build/migration commands. Directly declare the already-used `fastify-plugin`. | High |
| `backend/tsconfig*.json` | Keep; production build root corrected so the start command resolves to `dist/main.js`. | High |
| `backend/prisma.config.ts`, `prisma/schema.prisma`, `prisma/migrations/` | Keep as canonical database/tooling contract; runtime client is generated, not committed. | High |
| `backend/src/main.ts`, `src/app.ts` | Added; listener/shutdown separated from testable plugin/route construction and readiness. | High |
| `backend/Dockerfile`, `.dockerignore` | Added; production and migration targets, non-root runtime, secret/local-artifact exclusions. | High |
| `backend/.env.example`, `.gitignore`, `vitest.config.ts` | Keep; host-side development configuration, generated/secret exclusions, test runner. | High |
| `backend/node_modules/`, `dist/`, `src/generated/` | Generated local/build output; excluded from source control and Docker input where appropriate. | High |
| `backend/ai/`, `.junie/` | Keep documentation/local agent metadata; excluded from image context. No unrelated documentation cleanup. | High |
| `backend/redis/redis.conf` | Keep in place; canonical root Redis service now mounts it read-only. | High |
| `backend/redis/docker-compose.yml` | Keep as separately documented Redis-only host-development utility with loopback port 6379; not required by root stack. | High |
| `backend/redis/redis-schema.md` | Keep/update; points to integrated store, current session/access-token fields and TTLs, distinct deployment commands. | High |
| `backend/redis/session-store.ts` | Stale standalone reference: no imports from app/Prisma source, misses integrated auth-token/remember-me behavior. Marked legacy; recommend developer-approved removal after any external consumers are checked. | High internally; external use unknown |
| `backend/redis/auth_tokens.sql` | Keep as unshipped PostgreSQL design reference, not Redis configuration or a deployable Prisma migration. Its `auth_tokens` table and issue/consume functions exist in neither Prisma schema nor migration history and have no runtime references. Do not apply or delete blindly. | High |
| `backend/schema.sql` | Keep/mark legacy design reference. It diverges from initial migration (slug domain, timestamp triggers, historical invalid references); migration history, not this file, owns deployment. Recommend eventual archival rather than applying alongside Prisma. | High |

No legacy artifacts were deleted. This avoids accidentally discarding unshipped SQL
functionality or external development consumers.

## Initial migration repair

Clean-volume execution exposed two primary keys on `user_degrees` in the existing
initial migration. The extra UUID `id` definition was removed, preserving the
`(user_id, degree)` primary key required by Prisma's `UserDegree` model. This exact
migration could not previously have succeeded unchanged on PostgreSQL. This is a
minimal bootstrap repair, not an invitation to rewrite applied migration history.
If an existing database was manually initialized or has a differently repaired
migration, review its schema/history/checksums and use a developer-approved Prisma
baseline/resolve procedure; do not automatically reset, drop, or reapply it.

## Schema alignment added for first deployment

Static comparison found Prisma's `ProgramOffering` (`program_offerings`) absent
from the existing initial migration. The forward migration
`20261215_z_seed_auth_alignment` now creates that table and aligns login-event
checks with current auth-service event names. Readiness does not detect all feature-
level schema drift, so keep schema and migration review/tests in the release gate.

Synthetic fixture data lives in `backend/prisma/seed/seed.sql`; its runner checks
`SEED_TEST_USERS=true` before invoking Prisma. It is separate from migrations and
never runs during `migrate deploy`. The seed is local-profile only, with an explicit
staging dispatch opt-in; production rejects the flag and does not invoke the service.
`db:reset` remains a local destructive developer command and must never be used in
deploy automation. Area-guide claims that the backend lacks a manifest/migrations
are stale; the files inspected in this checkout determine startup.

## Agent-verifiable acceptance scenarios

1. Run `npm run prisma:generate`, `npm run typecheck`, `npm run build`, and
   `npm test -- --project unit --reporter=dot` in `backend`.
2. With configured environment inputs, run `docker compose config --quiet` for
   default/local/prod; inspect rendered dependency conditions, internal service URLs,
   absence of DB/Redis host ports, and both named volumes. Missing credentials must
   fail rendering. Never publish rendered configuration containing real passwords.
3. Build both targets with `docker compose build backend migrate`; verify the
   runtime contains `dist/main.js`/compiled generated client and no Prisma CLI/dev tools.
4. Using a **new isolated Compose project** and test-only credentials/volumes, run
   the backend stack and opt-in seed. Check every migration exits 0, fixture counts,
   `/health` 200, cookie-backed login, registration, and unauthenticated API 401.
5. Rerun `docker compose run --rm migrate`; expect no pending migrations and exit 0.
6. Store test markers in PostgreSQL and Redis, recreate the dependency containers,
   wait for health, and verify both markers survived. Test only the disposable project.
7. Stop one dependency and request `/health`; expect 503 without connection secrets;
   restore it and wait for readiness again. Confirm normal SIGTERM is clean.
8. Stop/remove only the disposable project's containers and test volumes. Record
   actual successes/failures/limits below and in the current branch tracker.

## Executed validation

- Backend registration/display-name and auth event constraints match the SQL
  migration contract; `program_offerings` exists after the forward migration.
- Synthetic seed SQL is idempotent and protected by the opt-in runner; test-user
  credentials are documented in `backend/prisma/seed/README.md`.
- Workflow source is wired to publish digest-pinned runtime and migration images
  together, wait for Postgres/Redis health, migrate on every deploy, guard dispatch
  refs, and enforce secure cookies remotely; GitHub Actions itself was not executed
  from this local workspace.
- Backend Prisma client generation, `npm run typecheck`, and `npm run build`: PASS.
- Backend focused unit suite (`9` tests): PASS.
- All six workflow YAML files and root Compose YAML parse successfully. `actionlint`
  is not installed; GitHub-hosted workflow execution was not performed.
- Compose default/local/prod config rendering and required-secret rejection: PASS.
- Docker backend, migration, and frontend image builds: PASS.
- Full local Compose profile: Postgres/Redis healthy; migrations and opt-in seed
  exit 0; frontend/backend healthy; Caddy serves frontend (`200`) and unauthenticated
  API `/api/v1/auth/me` (`401`). `docker compose --wait` is not used with the full
  local profile because the completed one-shot seed is correctly exited; the same
  startup without `--wait` succeeds.
- Seed rerun keeps fixture counts stable (3 demo users, 2 sample questions, 3
  program offerings); disabled seed runner is a no-op and production profile omits
  the seed service.
- Seeded login and `/auth/me` session round-trip through same-origin Caddy: PASS;
  local cookies are HttpOnly/SameSite=Lax without Secure. Registration persists and
  logs the new user (303); pending-account login is rejected as expected (403).
- Compose renders `SESSION_COOKIE_SECURE=true` for remote configuration: PASS.
- Isolated clean-volume `prisma migrate deploy`: PASS after fixing the confirmed
  duplicate-primary-key defect in `user_degrees`; migration rerun with no pending
  migrations: PASS.
- Live `/health` and unauthenticated `/api/v1/auth/me`: PASS (`200` and `401`).
- PostgreSQL and Redis markers survived container recreation without volume deletion:
  PASS. Redis outage produced non-sensitive readiness `503`; recovery: PASS.
- Backend SIGTERM stopped cleanly with exit code `0`: PASS. Disposable containers,
  volumes and network were removed.
- Final runtime image inspection: non-root user, compiled entrypoint/generated
  client, and no Prisma CLI/TypeScript after `--omit=dev --omit=optional`: PASS.
  All live deployment scenarios were rerun successfully against this final image.
- Migration image inspection: pinned Prisma CLI, config, schema and migration history:
  PASS.
- Local Caddy configuration validation: PASS.

The committed backend test suite contains no integration tests; database/auth
coverage above used the disposable Compose project and temporary synthetic users.
That project's containers, network, and named volumes were removed after testing;
no real database exists or was contacted.

