# KudaDalje.info — backend MVP blueprint

The [Fastify application](../src/app.ts) registers authentication, user, catalog, comparison, quiz and forum routes. The backend uses [Zod contracts](../src/contracts/) and [Prisma with PostgreSQL](../prisma/schema.prisma). The frontend still reads its local university catalog. See the [frontend blueprint](../../frontend/ai/blueprint.md#localization) for UI dictionaries and locale routing.

**Staging review · 25 December 2026.** This is a source review. Database contents, deployment and mail delivery require separate environment checks.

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

- [Catalog searches](../src/modules/catalog/catalog.repository.ts) join university and program translations with `locale = 'bs'` for both results and counts. The [program list contract](../src/contracts/catalog.ts) accepts an optional `language`, but the repository does not use it to select translations.
- University detail filters university and faculty translations to `bs`. If a name is missing, the [detail mapper](../src/modules/catalog/catalog.mapper.ts) uses the university code or faculty slug.
- [Comparison queries](../src/modules/compare/compare.repository.ts) join Bosnian program and faculty translations. The search and comparison joins require matching Bosnian rows.
- `GET /api/catalog/programs/:uni/:faculty/:program?locale=` returns one program in the requested language with its tuition and budget places.
- `POST /api/quiz/recommendations` takes six RIASEC scores, study preferences and a locale. It returns three occupations with the programs that lead to them, linked through `program_occupations`. It stores nothing. See the [quiz documentation](../../frontend/ai/quiz.md).

Selecting a response language for the search, university detail and comparison endpoints remains future work. Saving an English account preference or visiting an English frontend page leaves these queries unchanged.
- Dashboard bookmarks accept `locale`. The [user mapper](../src/modules/users/users.mapper.ts) tries that translation, then Bosnian, then the entity slug.

The account preference and browser URL do not switch the existing catalog or comparison queries. [Bilingual autocomplete](kudadalje-agent-docs/progress/feat/catalog-search-plan/catalog-search-plan.md) remains planned.

## Catalog and service targets

The [draft import files](../prisma/catalog/README.md) cover UNSA, IUS, IBU and SSST for 2026/27. Their source totals are 4 universities, 40 faculties, 232 programs and 707 offerings. The [synthetic seed](../prisma/seed/README.md) is separate and for development or opted-in staging only.

| Current GET route | Data returned |
| --- | --- |
| `/api/catalog/universities` | Paginated summaries with optional search and sector filters |
| `/api/catalog/universities/:slug` | University and faculty summaries. Programs are absent. |
| `/api/catalog/programs` | Paginated program summaries. Full program detail is still needed. |
| `/api/compare/compare` | Comparison by two to four program IDs. Both the [mount prefix](../src/app.ts) and [route](../src/modules/compare/compare.routes.ts) include `compare`. |

**Publication gap.** The [catalog](../src/modules/catalog/catalog.repository.ts) and [comparison](../src/modules/compare/compare.repository.ts) queries filter deleted records but do not require published status. Draft records can appear in API responses. Check visibility across parent and child records before exposing the imports. The public frontend still uses its local catalog.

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

Two-factor authentication is unavailable. The [email-change service](../src/modules/users/users.service.ts) generates links to `/settings/account/verify-email` or its English equivalent. The frontend lacks that route and a call to `POST /api/auth/verify-email-change`.

### Forum and remaining services

[Forum routes](../src/modules/forum/forum.routes.ts) under /api/forum support question lists, individual questions, author edits and deletion, flat reply reads, posting, voting, reporting and moderation. Authenticated roles can ask and answer. Moderation requires a moderator or admin. Public discussion reads and author changes require a published, non-deleted university. Question edits check the content revision. Deletion removes authorship and text, and locks the discussion. A notice remains while there are visible replies. The database trigger owns reply counts.

[Forum voting](../../frontend/ai/ForumVoting.md) returns a public net score and a private `viewerVote` on each question and reply. POST sets or switches a vote and DELETE clears it at `/api/forum/questions/:id/votes` and `/api/forum/replies/:id/votes`. Both return HTTP 200 with the score and selection. Only authenticated members can vote on other authors’ visible contributions in open discussions. PostgreSQL enforces one vote per target and member and updates the score.

GET /api/users/profile/:username returns a limited profile or a members-only notice for guests. Forum author labels expose the first name, surname initial, username and role. Account deletion detaches authored content. See [Task 13](../../frontend/ai/ForumReplies.md) for rollout and verification.

Survey submission, staff management and the catalog Q&A service remain open. For Q&A, keep credentials on the server and history in the current session. Preserve user submissions in their original language.
