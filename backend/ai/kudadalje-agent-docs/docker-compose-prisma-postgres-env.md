---
sessionId: session-261212-014107-15st
---

# Requirements

### Overview & Goals
Make the backend deployable with PostgreSQL managed by the repository-root Docker Compose stack while keeping database credentials in the root `.env` and ensuring both Compose and the backend receive the correct connection settings.

### Scope
#### In Scope
- Configure the parent Compose stack to load the root `.env` explicitly or through Compose’s project-directory environment loading.
- Define PostgreSQL credentials and database settings from required environment variables, with persistent storage and a healthcheck.
- Pass the backend a `DATABASE_URL` whose hostname is the Compose PostgreSQL service name, not `localhost` or `127.0.0.1`.
- Run Prisma migrations with `prisma migrate deploy` only after PostgreSQL is healthy.
- Document local and server deployment commands, required variables, secret handling, and the distinction between Compose interpolation and a service `env_file`.

#### Out of Scope
- Changing the Prisma schema, generated client, application data model, or authentication behavior.
- Committing a real `.env` file or any database credentials.
- Replacing the existing `src/config/env.ts` validation or `src/plugins/prisma.ts` connection setup.

### Functional Requirements
- The root `.env` remains the source of deployment secrets and is excluded from version control; `.env.example` documents the required variable names without real values.
- Compose fails early when required database variables are missing instead of starting with empty credentials.
- Containers communicate over the Compose network using the PostgreSQL service name and internal port `5432`.
- PostgreSQL data survives container recreation through a named volume.
- The backend starts only after the database healthcheck passes and the current Prisma migrations are applied.
- The configuration remains compatible with the already-corrected `prisma.config.ts`, which uses `env("DATABASE_URL")` for Prisma CLI operations.

# Technical Design

### Current Implementation
- `backend/prisma.config.ts` loads `dotenv/config` and configures Prisma with `datasource.url: env("DATABASE_URL")`.
- `backend/src/config/env.ts` requires a valid PostgreSQL URL and fails fast when `DATABASE_URL` is absent or malformed.
- `backend/src/plugins/prisma.ts` creates `PrismaPg` with `app.env.DATABASE_URL`, so the running application only needs the variable in its container environment; it does not need to read the parent `.env` file directly.
- `backend/package.json` already exposes `prisma:migrate` as `prisma migrate dev` and includes `prisma` as a development dependency; production deployment should use `prisma migrate deploy`, not `migrate dev`.
- `backend/redis/docker-compose.yml` provides an existing convention for required Compose variables using `${NAME:?message}`, but it is Redis-only and should not be treated as the complete application stack.

### Key Decisions
- Keep the deployment `.env` at the Compose project root and make its loading explicit in the deployment instructions with `docker compose --env-file .env ...`; this avoids relying on the caller’s working directory.
- Pass only explicitly needed variables to each service rather than mounting the entire secret file into every container. Compose interpolation supplies PostgreSQL credentials to the database service and a separately constructed `DATABASE_URL` to the backend.
- Use the PostgreSQL Compose service name, such as `postgres`, in `DATABASE_URL`; `localhost` inside the backend container refers to the backend container itself.
- Gate backend startup on a PostgreSQL healthcheck and apply migrations as a deployment step before serving traffic. This avoids treating database creation and schema migration as the same operation.

### Proposed Changes
- Update the repository-root `../docker-compose.yml`—the file is outside the supplied backend checkout and must be edited from the repository root—to add or align `postgres` and backend services.
- Configure PostgreSQL with `POSTGRES_DB`, `POSTGRES_USER`, and `POSTGRES_PASSWORD` sourced from required root `.env` variables, a named data volume, and `pg_isready` healthcheck.
- Configure the backend service with an explicit `DATABASE_URL` such as `postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/${POSTGRES_DB}?schema=public`; document that credentials containing URL-reserved characters must be URL-encoded or handled through a separately provided encoded URL variable.
- Add `depends_on` health-based ordering and a migration execution path using `npx prisma migrate deploy` before `node dist/main.js`, either in the backend container command/entrypoint or as an explicit one-shot deployment command, according to the existing backend image layout.
- Extend `backend/.env.example` with the Compose/server variable contract while retaining a localhost URL for non-Compose development, and document that `DATABASE_URL` differs between host execution and container execution.
- Preserve the existing application configuration flow: Compose injects `DATABASE_URL`, `loadEnv()` validates it, and `prismaPlugin` passes it to `PrismaPg`.

### Data Models / Contracts
Required deployment variables should be defined once and referenced consistently:

```text
POSTGRES_DB
POSTGRES_USER
POSTGRES_PASSWORD
DATABASE_URL=postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/${POSTGRES_DB}?schema=public
```

The production migration flow is:

```text
root .env -> Compose interpolation -> postgres environment
root .env -> Compose interpolation -> backend DATABASE_URL
postgres healthcheck -> prisma migrate deploy -> backend process
```

### Risks
- A URL assembled from a password containing `@`, `:`, `/`, or `#` can be invalid; the deployment documentation must require URL encoding or use a pre-encoded complete `DATABASE_URL`.
- `depends_on` controls startup order but does not replace the PostgreSQL healthcheck; both are required for reliable first deployment.
- `docker compose up -d` creates the database container and empty database, but it does not automatically apply Prisma migrations unless the migration command is included in the backend startup path or run explicitly.
- The current repository context does not expose the parent Compose file, so its existing service names, build context, and backend image command must be reconciled before editing rather than overwritten speculatively.

# Testing

### Validation Approach
- Validate the Compose configuration with the root `.env` supplied explicitly and inspect the rendered configuration to confirm that secrets are resolved without exposing them in committed files.
- Start PostgreSQL and verify its healthcheck reaches `healthy` and its named volume is used.
- Run `prisma migrate deploy` against the Compose database and verify that the existing migration is recorded successfully and is safe to rerun.
- Start the backend with the injected container-network `DATABASE_URL`; verify `loadEnv()` accepts it and `src/plugins/prisma.ts` connects through the `postgres` service name.
- Confirm that host-side Prisma commands use the host-reachable database URL only when PostgreSQL publishes a host port; container-side commands use the internal service hostname.

### Key Scenarios
- Missing `POSTGRES_PASSWORD` or another required variable causes Compose configuration/startup to fail with a clear message.
- Backend starts after PostgreSQL becomes healthy on a clean volume, migrations apply, and the application can connect.
- Re-running deployment does not recreate data or reapply already-recorded migrations.
- A backend container restarted after PostgreSQL is already running reconnects using the same injected URL.

### Test Changes
- Add or update deployment documentation and environment examples rather than embedding secrets in tests.
- If the repository’s Compose stack has automated checks, add a configuration-level smoke check for required variables, service-name connectivity, health-based ordering, and migration execution.

# Delivery Steps

###   Step 1: Align root Compose database services
The repository-root Compose stack defines a persistent, health-checked PostgreSQL service and a backend service contract sourced from the root `.env`.

- Inspect the existing parent `docker-compose.yml` and preserve its current services and networks.
- Add or update PostgreSQL credentials using required Compose variables with fail-fast messages.
- Add a named PostgreSQL data volume and a `pg_isready` healthcheck.
- Pass the backend an explicit `DATABASE_URL` using the PostgreSQL service name and internal port `5432`.
- Add health-based `depends_on` without exposing database credentials in committed files.

###   Step 2: Wire Prisma migration startup
A deployment of the backend applies pending Prisma migrations after PostgreSQL is healthy and before the application accepts traffic.

- Add the production migration command using `prisma migrate deploy`, keeping `prisma migrate dev` for development only.
- Integrate the migration step with the existing backend image command or provide a documented one-shot Compose migration command, based on the parent stack’s actual image layout.
- Preserve `prisma.config.ts`, `loadEnv()`, and `prismaPlugin` as the existing configuration and connection path.
- Ensure the migration flow is idempotent across restarts and does not reset the database.

###   Step 3: Document environment and deployment contract
Developers and server operators have an explicit, safe procedure for supplying the root `.env` and connecting Prisma to the Compose-created database.

- Update `backend/.env.example` with the required PostgreSQL/Compose variables and distinguish host URLs from container URLs.
- Document `docker compose --env-file .env up -d` and the migration/startup sequence from the repository root.
- Explain that Compose interpolation and `env_file` serve different purposes and that the backend does not need to read `../.env` directly.
- Document URL-encoding requirements for database credentials and ensure real secrets remain outside version control.

###   Step 4: Validate first-deployment and restart flows
The Compose configuration, database health, migration behavior, and backend connectivity are verified without leaking secret values.

- Render the Compose configuration with a test environment and check required-variable failures.
- Start the database on a clean volume, wait for health, and apply migrations.
- Start or restart the backend and verify the injected service-network URL is accepted by environment validation and Prisma.
- Re-run the deployment to confirm persistent data and already-applied migrations are retained.