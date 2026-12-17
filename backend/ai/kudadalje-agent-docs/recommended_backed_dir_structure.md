# KudaDalje.info — Recommended Backend Directory Structure

**Status:** proposed · **Branch:** feat/db-prisma · **Date:** 2026-12-11 (Europe/Sarajevo)
**Scope:** Fastify API + Prisma/PostgreSQL 18. Applies the repository rules and `../blueprint.md`.

## 1. Locked decisions

| Area               | Decision                                                                                                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Service layout     | Feature modules under `src/modules/<domain>` (routes / service / repository / mapper)                                                                                           |
| DB source of truth | **Prisma Migrate.** `schema.prisma` derived from `../../schema.sql` once; migrations own the DB afterwards                                                                            |
| API contracts      | Local `../../src/contracts` (Zod schemas + inferred types, frontend-importable)                                                                                                       |
| Validation         | Zod + `fastify-type-provider-zod`                                                                                                                                               |
| Tests              | Vitest (unit + Postgres-backed integration)                                                                                                                                     |
| Dev infra          | **Nothing added to docker-compose** — Postgres/Redis already provisioned by the developer                                                                                       |
| Sessions           | `@fastify/cookie` + existing `SessionStore` (moved from `../../redis/session-store.ts`). Supersedes the blueprint's `@fastify/session` note (blueprint text to be updated separately) |
| Runtime            | ESM (`"type": "module"`), Node >= 22, TS strict, `tsx` for dev, `tsc` for build                                                                                                 |
| Passwords          | Argon2 (`argon2`)                                                                                                                                                               |

## 2. Folder structure

```text
backend/
├── package.json                 # deps + scripts (see §5)
├── package-lock.json
├── tsconfig.json                # strict, ESM, bundler-free
├── tsconfig.build.json          # emit to dist/, excludes tests
├── vitest.config.ts             # unit + integration projects
├── prisma.config.ts             # Prisma 7 config: schema path, migrations dir, seed, dotenv
├── .env.example                 # documented env vars (see §6)
├── .env                         # git-ignored
├── .gitignore                   # node_modules, dist, .env, src/generated, coverage
│
├── prisma/
│   ├── schema.prisma            # models translated from schema.sql (base columns only)
│   ├── seed.ts                  # locales (bs/en) + optional demo catalog
│   └── migrations/
│       ├── migration_lock.toml
│       └── 20261211_init/
│           └── migration.sql    # schema.sql content: extensions, functions, triggers,
│                                #   generated columns, CHECKs, partial/GIN indexes, FK
│
├── sql/                         # raw SQL that Prisma cannot express, kept for review
│   ├── generated_columns.sql    # name_search*, programs.content_tsv, *_translations.content_tsv
│   ├── functions_triggers.sql   # replies_sync_question, *_votes_sync_score
│   └── README.md                # maps each file to the migration that runs it
│
├── src/
│   ├── main.ts                  # bootstrap: env -> buildApp() -> listen
│   ├── app.ts                   # Fastify factory: plugins, hooks, error handler, route registration
│   │
│   ├── config/
│   │   ├── env.ts               # Zod-validated process.env (fail fast)
│   │   └── constants.ts         # timeouts, pagination caps, TTLs
│   │
│   ├── plugins/                 # Fastify plugin wrappers (one concern each)
│   │   ├── prisma.ts            # PrismaClient + PrismaPg adapter, decorates app.prisma
│   │   ├── redis.ts             # ioredis client, decorates app.redis
│   │   ├── session.ts           # @fastify/cookie + decorate request.session (SessionStore)
│   │   ├── auth-guards.ts       # requireAuth, requireRole(...) preHandlers
│   │   ├── cors.ts, helmet.ts, rate-limit.ts
│   │   ├── swagger.ts           # OpenAPI from Zod schemas
│   │   └── error-handler.ts     # maps AppError -> RFC7807 problem+json
│   │
│   ├── modules/                 # business domains (see §3/§4)
│   │   ├── catalog/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── forum/
│   │   ├── compare/
│   │   ├── quiz/
│   │   ├── survey/
│   │   ├── admin/
│   │   ├── qa/
│   │   └── index.ts             # registers every module's routes under /api/v1
│   │
│   ├── contracts/               # Zod schemas = validation + shared types
│   │   ├── common.ts            # pagination, problem+json, slug, uuid, locale
│   │   ├── catalog.ts
│   │   ├── auth.ts
│   │   ├── users.ts
│   │   ├── forum.ts
│   │   ├── compare.ts, quiz.ts, survey.ts, admin.ts, qa.ts
│   │   └── index.ts
│   │
│   ├── lib/                     # cross-cutting helpers, no framework coupling
│   │   ├── session-store.ts     # moved from redis/session-store.ts (single owner of key names)
│   │   ├── password.ts          # argon2 hash/verify
│   │   ├── permissions.ts       # role -> capability matrix (blueprint table)
│   │   ├── pagination.ts, slug.ts, errors.ts (AppError classes)
│   │   └── prisma-errors.ts     # P2002/P2025 -> AppError mapping
│   │
│   ├── types/
│   │   └── fastify.d.ts         # module augmentation: FastifyInstance.prisma/redis, FastifyRequest.session
│   │
│   ├── jobs/                    # optional, non-request work (audit pruning, session cleanup)
│   └── generated/prisma/        # Prisma 7 client output — git-ignored, built by postinstall
│
├── test/
│   ├── helpers/                 # buildApp() fixture, db truncate, factory functions
│   ├── unit/                    # services with mocked repositories
│   └── integration/             # routes against a real Postgres test DB
│
├── ai/                          # existing area docs + trackers (unchanged)
├── redis/                       # existing (session-store.ts stays as reference)
└── schema.sql                   # kept as historical reference; NOT authoritative after init migration
```

## 3. Module anatomy (convention for every folder in `../../src/modules`)

```text
src/modules/<domain>/
├── <domain>.routes.ts       # Fastify plugin: paths, Zod schemas, auth guards, no Prisma
├── <domain>.service.ts      # business rules; takes/returns contracts types
├── <domain>.repository.ts   # ONLY place that touches app.prisma (incl. $queryRaw for search)
└── <domain>.mapper.ts       # DB row / Prisma model -> API DTO (drop internal columns)
```

Rules: routes never import Prisma; repositories never throw HTTP errors (they throw `AppError`); Zod schemas live in `../../src/contracts` and are referenced by both routes and frontend.

## 4. Domain -> responsibility map

| Module    | Endpoints (`/api/v1`)                                                         | Notes                                                                         |
| --------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `catalog` | `/universities`, `/universities/:slug` (with faculties+programs), `/programs` | Slug resolution; `unaccent`/trgm search via `$queryRaw` on generated columns  |
| `auth`    | `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/me`                   | Session via `SessionStore`; only the four public roles accepted on register   |
| `users`   | `/users/me` (profile, saved quiz state)                                       | Owner-only guard                                                              |
| `forum`   | `/universities/:slug/questions`, `/questions/:id/replies`, votes, reports     | Server-side permission on every write; moderation endpoints admin-only        |
| `compare` | `/compare`                                                                    | Read-only program comparison                                                  |
| `quiz`    | `/quiz/results`                                                               | Save results (students+), anonymous allowed otherwise                         |
| `survey`  | `/survey`                                                                     | Anonymous feedback (nullable author)                                          |
| `admin`   | `/admin/universities`, `/admin/faculties`, `/admin/programs`, `/admin/admins` | Catalog CRUD + admin assignment; writes `audit_log` in same transaction       |
| `qa`      | `/qa`                                                                         | Catalog-grounded Q&A; model creds stay server-side, chat history session-only |

Guards: `admin`/`super_admin` for moderation & catalog; `student|alumni|eif` for answering; private dashboard data restricted to owner — enforced in `plugins/auth-guards.ts` + `lib/permissions.ts`.

## 5. Prisma 7 setup — exact npm commands

```bash
# 1) runtime: client + Postgres driver adapter (Prisma 7 uses the TS query compiler + driver adapters)
npm install @prisma/client@7 @prisma/adapter-pg

# 2) CLI (dev dependency)
npm install -D prisma@7

# 3) scaffold prisma/schema.prisma, prisma.config.ts and .env
npx prisma init --datasource-provider postgresql

# 4) verify
npx prisma -v
```

pnpm: `pnpm add @prisma/client@7 @prisma/adapter-pg && pnpm add -D prisma@7`.
yarn: `yarn add @prisma/client@7 @prisma/adapter-pg && yarn add -D prisma@7`.

`../../prisma.config.ts`:

```ts
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
	schema: "prisma/schema.prisma",
	migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
});
```

`schema.prisma` head:

```prisma
generator client {
  provider = "prisma-client"          // Prisma 7 default generator
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Client wiring in `../../src/plugins/prisma.ts`:

```ts
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
export const prisma = new PrismaClient({ adapter });
```
Exact generated export path is confirmed after the first `prisma generate` (check the generated README).

### 5.1 Migration translation rules (from schema.sql -> schema.prisma)

- **Do not** turn `text + CHECK (... IN ...)` columns into Prisma `enum` (that would create PG enum types). Keep them as `String` and preserve the CHECK in raw SQL.
- `slug_text` domain -> `String` column; re-add the regex/length **CHECK by hand** in the init migration.
- `updated_at` triggers (`set_updated_at()`) -> Prisma `@updatedAt` on the models; drop that function and its triggers from the migration. `@updatedAt` is client-side, so **all writes must go through Prisma** (document this in the repo README).
- Generated columns (`name_search` on universities/faculties/programs/program_translations, `programs.content_tsv`, `program_translations.content_tsv`) -> keep as raw SQL in `../sql-DONT-USE`, injected into the `--create-only` migration; declare as `Unsupported("tsvector")` where Prisma needs the column present. **List them for review.**
- Non-timestamp triggers (`replies_sync_question`, `question_votes_sync_score`, `reply_votes_sync_score`) -> raw SQL in `../sql-DONT-USE`. **List them for review.**
- **Keep every** extension (`unaccent`, `pg_trgm`, `btree_gist`), CHECK, UNIQUE, partial index, GIN index, composite FK and default (`uuidv7()`). Nothing dropped.
- Strip `BEGIN;`/`COMMIT;` (Prisma wraps migrations in a transaction) and the `server_version` DO-block; enforce PG18 via docs/CI and set the timezone via `DATABASE_URL` (`?options=-c%20timezone%3DUTC`).
- Workflow: `npx prisma migrate dev --create-only --name init` -> paste/patch schema.sql content -> `npx prisma migrate dev`. Cross-check with `npx prisma migrate diff` that no destructive changes remain. `prisma db pull` is **not** the workflow (Migrate owns the schema) and is used only once in a throwaway DB as a sanity check.

## 6. Environment variables (`../../../.env.example`)

```env
NODE_ENV=development
HOST=0.0.0.0
PORT=3000
DATABASE_URL=postgresql://user:pass@127.0.0.1:5432/kudadalje?options=-c%20timezone%3DUTC
REDIS_URL=redis://:password@127.0.0.1:6379
SESSION_COOKIE_NAME=sid
LOG_LEVEL=info
# QA/LLM credentials stay server-side only (never exposed to the client)
```

## 7. package.json scripts and build config

| Script            | Command                        |
| ----------------- | ------------------------------ |
| `dev`             | `tsx watch src/main.ts`        |
| `build`           | `tsc -p tsconfig.build.json`   |
| `start`           | `node dist/main.js`            |
| `typecheck`       | `tsc --noEmit`                 |
| `test`            | `vitest run`                   |
| `test:watch`      | `vitest`                       |
| `prisma:generate` | `prisma generate`              |
| `prisma:migrate`  | `prisma migrate dev`           |
| `prisma:seed`     | `prisma db seed`               |
| `db:reset`        | `prisma migrate reset --force` |
| `postinstall`     | `prisma generate`              |

`../../tsconfig.json`: `strict`, `module`/`moduleResolution` = `NodeNext`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`. `tsconfig.build.json` extends it, `outDir: dist`, excludes `test/`.

## 8. Testing

- `test/unit/**`: services with mocked repositories, mapper edge cases, `permissions` matrix.
- `test/integration/**`: `buildApp()` against a real Postgres test DB (`DATABASE_URL_TEST`), run `prisma migrate deploy` first, truncate tables between tests.
- Critical cases: registration role whitelist, session create/revoke, slug -> university+faculties+programs, forum write permission (guest denied), moderation admin-only, owner-only `/me`, catalog search on generated columns, `audit_log` written in the same transaction as an admin change.
- `../../vitest.config.ts` uses two projects (unit / integration) so `npm test` stays fast.

## 9. Guardrails

- Raw SQL allowed **only** in `*.repository.ts` and `../../prisma/migrations`.
- Every request/response validated by a Zod schema from `../../src/contracts`.
- No secrets in code; only `../../src/config/env.ts` reads `process.env`.
- `../../schema.sql` is frozen as historical reference; the init migration is the source of truth from now on.

## 10. Assumptions

- Existing Postgres 18 + Redis are provided locally by the developer (compose already present/commented); this doc adds nothing to compose.
- `progress/feat/db-prisma.md` will be created/appended per repo rules when this is implemented.
- The blueprint's `@fastify/session` line is treated as superseded by the repo's custom `SessionStore`; updating the blueprint is a separate, doc-only change.
