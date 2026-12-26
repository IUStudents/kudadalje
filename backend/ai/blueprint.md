# KudaDalje.info — backend MVP blueprint

The [Fastify application](../src/app.ts) registers authentication, user, catalog, comparison and forum routes. The backend uses [Zod contracts](../src/contracts/) and [Prisma with PostgreSQL](../prisma/schema.prisma). The university directory and detail pages now render via SSR from the public catalog API (`feat/uni-full-api`, verified in isolated local fixtures; staging and production rollout remain pending). See the [frontend blueprint](../../frontend/ai/blueprint.md#localization) for UI dictionaries and locale routing.

**Staging review · 26 December 2026.** Local fixture verification passed for Phases 1–6 of the university SSR/discussion cache architecture; live staging database contents, Cloudflare edge caching, email delivery and production rollout require separate environment checks and approvals.

## Localization

### Supported locales and account preferences

The Prisma `Locale` model maps to `locales`. Its primary key is `code`, with `name`, `isEnabled` and `sortOrder` for each language. The [seed data](../prisma/seed/seed.sql) includes Bosnian (`bs`) and English (`en`). Reuse the Zod [localeSchema](../src/contracts/common.ts) for these values.

[Registration](../src/contracts/auth.ts) requires an explicit `locale`. The database default for `User.locale` is `bs`. The [profile contracts](../src/contracts/users.ts) support saving this preference, and the frontend uses `PATCH /api/users/me/settings/profile`. The frontend owns the `kd_locale` cookie and resolves the interface language from the route. Only frontend pages use the `/en` prefix.

### Storing catalog text

Each translation row references one entity and one `Locale.code`. The composite primary key allows one translation per entity per language. When adding seed content, create the entity once and provide `bs` and `en` rows with the same entity ID in `backend/prisma/seed/seed.sql`.

| Prisma model | PostgreSQL table | Primary key | Authored fields |
| --- | --- | --- | --- |
| `UniversityTranslation` | `university_translations` | `universityId`, `locale` | `name`, optional `about` |
| `FacultyTranslation` | `faculty_translations` | `facultyId`, `locale` | `name` |
| `ProgramTranslation` | `program_translations` | `programId`, `locale` | `name`, `content` |
| `OccupationTranslation` | `occupation_translations` | `occupationId`, `locale` | `name`, optional `description` |

Keep codes, slugs, relationships and numeric facts on their owning models. For example, `Program.durationSemesters` and `Program.teachingLanguage` describe the program, while `ProgramOffering` stores tuition and quotas. A program taught in English can have a Bosnian description. Store forum questions and replies as submitted in `Question.title`, `Question.body` and `Reply.body`.

### Current API behavior

- **Public localized catalog reads (verified locally):** `GET /api/catalog/university-directory?locale=bs|en` returns all published, non-deleted universities; `GET /api/catalog/universities/:slug?locale=bs|en` returns one published, non-deleted university with its published faculties and published programs in a single request. Both resolve translations using requested locale → `bs` → code/slug fallback (and optional `about` → `bs` → `null`), skip `sessionPlugin` lookup/`Set-Cookie`, and emit `public, max-age=60, s-maxage=2592000` only when `PUBLIC_CATALOG_CACHE_ENABLED=true` (default `false`) on canonical `200` responses; errors, missing-locale legacy calls, and disabled-gate responses return `private, no-store`.
- Autocomplete (`GET /api/catalog/search`) resolves locale (`query.locale` → `kd_locale` → `bs`) and filters to published, non-deleted records.
- Older paginated [catalog searches](../src/modules/catalog/catalog.repository.ts) (`/api/catalog/universities`, `/api/catalog/programs`) still join university and program translations with `locale = 'bs'` for both results and counts. The [program list contract](../src/contracts/catalog.ts) accepts an optional `language`, but the repository does not use it to select translations.
- [Comparison queries](../src/modules/compare/compare.repository.ts) join Bosnian program and faculty translations. The search and comparison joins require matching Bosnian rows.
- Dashboard bookmarks accept `locale`. The [user mapper](../src/modules/users/users.mapper.ts) tries that translation, then Bosnian, then the entity slug.

The account preference does not change canonical public catalog responses (`?locale=bs|en` is the explicit key). [Bilingual autocomplete](kudadalje-agent-docs/progress/feat/catalog-search-plan/catalog-search-plan.md) remains planned.

## Catalog and service targets

The [draft import files](../prisma/catalog/README.md) cover UNSA, IUS, IBU and SSST for 2026/27. Their source totals are 4 universities, 40 faculties, 232 programs and 707 offerings. The [synthetic seed](../prisma/seed/README.md) is separate and for development or opted-in staging only.

| Current GET route | Data returned |
| --- | --- |
| `/api/catalog/university-directory?locale=bs\|en` | Unpaginated, localized list of all published, non-deleted universities (public cache-gated) |
| `/api/catalog/universities/:slug?locale=bs\|en` | Localized published university tree with published faculties and published programs (public cache-gated on canonical `?locale=`) |
| `/api/catalog/universities` | Legacy paginated summaries with optional search and sector filters |
| `/api/catalog/programs` | Legacy paginated program summaries. Full program detail is available at `/api/catalog/programs/:uni/:faculty/:program`. |
| `/api/compare/compare` | Comparison by two to four program IDs. Both the [mount prefix](../src/app.ts) and [route](../src/modules/compare/compare.routes.ts) include `compare`. |

**Remaining publication gap.** The newer public university directory, university detail, and autocomplete queries enforce published, non-deleted predicates across parent and child records. The older `/api/catalog/universities`, `/api/catalog/programs`, and `/api/compare/compare` queries still filter deleted records without requiring published status. Check visibility across parent and child records before exposing draft imports through those routes.

## Authentication and access control

The [auth routes](../src/modules/auth/auth.routes.ts) use a [cookie plugin](../src/plugins/session.ts) and [Redis session store](../redis/redis-schema.md). The [role matrix](../src/lib/permissions.ts) defines `user`, `student`, `alumni`, `eif`, `moderator` and `admin`. Only the first two can self-register.

The endpoints below use `/api/auth`.

| Endpoint | Behaviour |
| --- | --- |
| `POST /register` | Return `201` JSON with the public user, `verificationRequired`, and `emailDelivery`. Record terms acceptance and create no session or auth cookies. Accept only `user` and `student` self-registration roles. |
| `POST /verify-email` | Consume a single-use hashed token transactionally and return `{ verified: true }` without creating a session. |
| `POST /verify-email-change` | Confirm a requested change to an existing account’s email address. This is separate from signup verification. |
| `POST /resend-verification` | Return generic `202 { accepted: true }` for syntactically valid emails, with cooldown and enumeration-safe behavior. |
| `POST /login` | Verify the password before disclosing pending/suspended state, then set HTTP-only session and auth-token cookies. |
| `POST /logout` | Revoke the session and clear both cookies, including for stale account sessions. |
| `GET /me` | Return the signed-in user and role. |

Registration terms are stored as `termsAcceptedAt` and `termsVersion`. Local/default configuration keeps `EMAIL_VERIFICATION_ENABLED=false` and accepts SMTP placeholders. Staging and production must provide real `APP_PUBLIC_URL` and SMTP variables before enabling verification.

### Dashboard and settings

The [user routes](../src/modules/users/users.routes.ts) require an authenticated owner. `GET/PATCH /api/users/me` reads or updates the profile. The GET response includes `savedQuiz.quizResults`. Posts, replies and bookmarks have separate paginated GET routes under `/api/users/me`. No bookmark mutation or quiz submission route is registered.

The settings API exposes the following endpoints relative to `/api/users/me/settings`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | Base path, `/profile`, `/account`, `/security`, `/notifications` | Aggregate or section data |
| PATCH | `/profile`, `/account`, `/notifications` | Save section changes, including a requested email change |
| POST | `/security/password`, `/security/sessions/:sessionId/revoke`, `/security/sessions/revoke-all` | Change password or revoke sessions |
| POST / DELETE | POST `/account/deactivate`, DELETE `/account` | Deactivate or delete the account |
| GET | `/export` | Download CSV |

Two-factor authentication is unavailable. The [email-change service](../src/modules/users/users.service.ts) generates links to `/settings/account/verify-email` or its English equivalent. The frontend confirms the link at its public [verification page](../../frontend/src/components/settings/VerifyEmailChangePage.tsx) through `POST /api/auth/verify-email-change`. Email-change messages use dedicated copy in the [mail client](../src/lib/mail.ts). Live delivery still needs staging verification.

### Forum and remaining services

[Forum routes](../src/modules/forum/forum.routes.ts) under `/api/forum` separate public content projections from private viewer-aware reads and authenticated writes:

- **Public content projections (session-free, cache-gated):** `GET /api/forum/public/universities/:slug/questions` returns visible main question text/revisions (recent-first, no query params) and `GET /api/forum/public/questions/:id/replies` returns flat visible replies for one root question (oldest-first, no query params). Both skip `sessionPlugin` and `requireAuth`, omit viewer state, scores, counts and author profiles, and emit `public, max-age=15, s-maxage=2592000` only when `PUBLIC_FORUM_CACHE_ENABLED=true` (default `false`) on canonical `200` responses.
- **Private viewer-aware reads (`private, no-store`):** `POST /api/forum/universities/:slug/discussion-state` returns a bounded batch (max 100 combined IDs) of live counts, scores, `viewerVote`, author labels, permissions (`canEdit`/`canDelete`/`canReply`/`canVote`) and closed-question notices. Existing private routes (`GET /universities/:slug/questions`, `GET /questions/:id`, `GET /questions/:id/replies`) remain available and uncached (`private, no-store`).
- **Authenticated writes and exact post-commit cache purges (`private, no-store`):** Authenticated roles can ask, edit, delete questions, reply (depth 0–5), delete their own replies (`DELETE /api/forum/replies/:id`, returning `200 { id, questionId }`), vote and report. Moderation requires `moderator` or `admin`. Author reply deletion atomically sets `Reply.deletedAt`, clears `authorId`/`body`, sets `status = 'hidden'`, clears matching `Question.acceptedReplyId`, preserves descendants, and is allowed even on closed/locked threads. Content-changing commits enqueue exact single-file purge targets (`F(slug)` or `R(questionId)`; moderation visibility hide on a question enqueues both) inside the same PostgreSQL transaction (`forum_cache_purge_outbox`), attempt bounded post-commit delivery via [Cloudflare single-file purge](../src/lib/cloudflare-purge.ts), retry durably via `FOR UPDATE SKIP LOCKED`, and signal `X-Cache-Refresh: pending` when delivery is deferred. Votes, reports, no-ops and lock/pin moderation enqueue zero purges. See the [edge runbook](kudadalje-agent-docs/progress/feat/universities-ssr-plan/edge-runbook.md) before enabling staging edge caching (Fastify `trustProxy` behind host Caddy still needs to be configured before multi-session staging traffic).

[Forum voting](../../frontend/ai/ForumVoting.md) returns a public net score and a private `viewerVote` on each question and reply (and via `discussion-state` in the university forum). POST sets or switches a vote and DELETE clears it at `/api/forum/questions/:id/votes` and `/api/forum/replies/:id/votes`. Both return HTTP 200 with the score and selection. Only authenticated members can vote on other authors’ visible contributions in open discussions. PostgreSQL enforces one vote per target and member and updates the score.

GET /api/users/profile/:username returns a limited profile or a members-only notice for guests. Forum author labels expose the first name, surname initial, username and role. Account deletion detaches authored content without triggering public cache purges. See [Task 13](../../frontend/ai/ForumReplies.md) for rollout and verification.

Survey submission, staff management and the catalog Q&A service remain open. For Q&A, keep credentials on the server and history in the current session. Preserve user submissions in their original language.
