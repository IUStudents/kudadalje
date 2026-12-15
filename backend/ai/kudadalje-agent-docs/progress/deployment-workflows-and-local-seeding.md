# Deployment workflows, Prisma migrations, local seed data, and sessions

## Deployment behavior

The frontend deployment remains digest-pinned and independent from the backend.
When backend files change, CI typechecks/tests the backend, then publishes both
`kudadalje-backend` (runtime target) and `kudadalje-backend-migration` (migration
target) from the same commit. The server `.env` stores their immutable digest
references. Deployments start/wait for healthy Postgres and Redis, pull the
pinned migration image, run `prisma migrate deploy`, and only then restart a
changed backend image. Migration failure exits the deploy before backend restart.
The workflow does not remove Docker volumes or issue database reset commands.

Push branch routing is staging for `develop`/`staging` and production for `main`.
Manual dispatch is guarded by the same branch conditions: staging cannot run from
`main`, and production cannot run from a non-`main` ref. Configure GitHub
Environment deployment branch restrictions as a second protection (staging:
`develop` and `staging`; production: `main`), and keep production approval rules
in the GitHub Environment if required by the project.

The root `.env` is not committed. The repository workspace had no root `.env`
when this guide was written, so no local or VPS secrets were inspected. An
existing server `.env` can be retained; add the missing `DATABASE_URL` there and
keep the raw `POSTGRES_PASSWORD` unchanged. The database URL must match the
Postgres container's credentials/database and use Compose DNS, not `localhost`:

```dotenv
POSTGRES_DB=kudadalje
POSTGRES_USER=kudadalje
POSTGRES_PASSWORD=<the-existing-raw-password>
DATABASE_URL=postgresql://kudadalje:<URL-encoded-password>@postgres:5432/kudadalje
```

For a password containing URI-reserved characters, percent-encode the password
component in `DATABASE_URL`; do not change the raw `POSTGRES_PASSWORD`. A URL
with `localhost` is for a process running on the host, not a container. Deployment
preflight checks the service host/port and required variable presence without
printing the connection string. Prisma must be able to authenticate with the
matching DB/user/password or migration will fail safely.

## Fresh database and schema alignment

The developer confirmed no database exists yet. The first deployment will apply
the complete committed migration history to a new persistent Postgres volume.
The migrations create the schema and insert the `bs`/`en` locales; the separate
seed SQL adds optional synthetic data. The forward migration
`20261215_z_seed_auth_alignment` creates the already-modeled
`program_offerings` table and aligns login-event check constraints with the auth
service's `register`, `pending_account`, `suspended_account`, and
`deactivated_expired` events. Prisma now maps the existing required
`users.display_name` column, and registration writes it; there is no new SQL
column for that existing field.

Do not edit a migration after it has been applied in any shared environment.
Once the initial deployment succeeds, every schema change must be represented by
a newly committed, ordered migration. `prisma migrate deploy` reads migration
files and Prisma's `_prisma_migrations` history, applies only pending migrations,
and does not generate migrations or reset data. The deployment runner executes
it on every deployment, where it is a no-op if there are no pending migrations.

## Safely changing the schema

1. Edit `backend/prisma/schema.prisma` for the intended model/column/index or
   relation, then run `npm run prisma:generate` and backend typecheck locally.
2. With a disposable local development database configured in `DATABASE_URL`,
   generate a reviewable migration without applying it:

   ```sh
   cd backend
   npx prisma migrate dev --name add_example_field --create-only
   ```

   Review the new SQL under `prisma/migrations/<timestamp>_add_example_field/`.
   Do not accept an unexpected table/column drop or an automatic reset prompt as
   a routine fix; investigate drift first.
3. Make the migration data-safe. For populated tables, prefer an additive
   nullable column or a safe default, backfill existing rows in a deliberate
   SQL step, validate the backfill, then make the column required in a later
   migration if needed. For renames/type changes, use expand-and-contract so
   the currently running application remains compatible while both versions
   can deploy. Add indexes/foreign keys with an approach suitable for the data
   size and deployment downtime budget.
4. Apply and test locally using `npx prisma migrate dev`, run tests against a
   disposable database with representative existing rows, and verify both the
   migrated rows and application reads/writes. Commit the Prisma schema and the
   complete new migration SQL together.
5. Staging and production only run `npm run db:migrate` (`prisma migrate deploy`)
   from the migration image built from that same commit. Confirm staging
   migration and app health before production; take/verify a database backup
   before any risky data transformation and rehearse restore. Never use
   `migrate reset`, `db push`, or `migrate dev` in deployment.

`migrate dev` is the development command that compares schema and migration
history and creates migrations; `migrate deploy` applies committed pending
migrations without generating or resetting them. Prisma 7 does not automatically
run seed scripts during migrate commands, so fixture seeding is an explicit,
separate action. See Prisma's [seeding workflow](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/seeding)
and [development/production migration workflow](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/development-and-production).

## Local fixture seed

The SQL file is `backend/prisma/seed/seed.sql`; it is included in the migration
image and run via `npm run db:seed-sql`. It has stable fixture IDs and
`ON CONFLICT DO NOTHING`, so a second run does not duplicate or overwrite the
fixture rows. Seeded entities cover catalog, programs/offerings, occupations,
active users/credentials, bookmarks, questions/replies/votes, moderation/report
records, quiz results, survey responses, audit events, and login events. All
catalog and forum content is synthetic.

To configure local development, copy `.env.example` to `.env`, set unique local
Postgres/Redis passwords and their matching complete URLs, then explicitly opt in:

```dotenv
SESSION_COOKIE_SECURE=false
SEED_TEST_USERS=true
DATABASE_URL=postgresql://kudadalje:<URL-encoded-password>@postgres:5432/kudadalje
```

Run `docker compose --profile local up --build -d`. Do not use Compose's `--wait`
flag when starting all local-profile services: the successful one-shot seed exits
by design, and Compose would report it as not-running. Check `docker compose
--profile local ps` and `curl http://localhost:8080/health` after startup. This
starts the local proxy at `http://localhost:8080`; `/api/*` is proxied to
the backend and all other paths go to the frontend. The seed waits for successful
migrations. The seeder is a one-shot service in the `local` profile; default
Compose/prod-profile deployment does not include it. The seed's entry script
also checks `SEED_TEST_USERS` itself, so invoking `npm run prisma:seed` without
explicit opt-in is a no-op.

The test account usernames/emails/password are documented in
`backend/prisma/seed/README.md`. The test password hash is Argon2id generated
with the backend's configured password parameters. All fixtures, including the
admin fixture, are local/dev-only by default. Staging seeding requires both the
manual dispatch checkbox and `SEED_TEST_USERS=true` in the staging VPS `.env`;
production's workflow refuses that flag and never invokes the seed service.

## Session cookies

Set `SESSION_COOKIE_SECURE=false` only in the local HTTP `.env` so browsers send
the HttpOnly session cookie over `http://localhost:8080`. SameSite remains `Lax`.
For staging/production HTTPS, the workflow explicitly writes
`SESSION_COOKIE_SECURE=true` before Compose starts the backend. Do not reuse the
local `.env` setting on a remote server. Prefer the Caddy same-origin URL when
manually testing cookies; direct frontend/backend ports are cross-origin and
require the browser requests and CORS configuration to include credentials.

## Validation performed for this change

Validation status will be appended after the backend typecheck/build/tests,
Compose rendering and disposable clean-volume migration/seed/login scenarios
are run. No existing database volume is used or removed by this work.
