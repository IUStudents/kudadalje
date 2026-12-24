# KudaDalje.info — backend MVP blueprint

The [Fastify application](../src/app.ts) registers authentication, user, catalog, comparison, quiz and forum routes. The backend uses [Zod contracts](../src/contracts/) and [Prisma with PostgreSQL](../prisma/schema.prisma). The frontend still reads its local university catalog. See the [frontend blueprint](../../frontend/ai/blueprint.md#localization) for UI dictionaries and locale routing.

## Localization

### Supported locales and account preferences

The Prisma `Locale` model maps to `locales`. Its primary key is `code`, with `name`, `isEnabled` and `sortOrder` for each language. The [seed data](../prisma/seed/seed.sql) includes Bosnian (`bs`) and English (`en`). Reuse the Zod [localeSchema](../src/contracts/common.ts) for these values.

[Registration](../src/contracts/auth.ts) and `User.locale` both default to `bs`. The [profile update contract](../src/contracts/users.ts) accepts an optional `locale`. This saved preference references `Locale.code`. The frontend URL controls the interface language separately. The `/en` prefix applies only to frontend pages.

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

## Catalog and service targets

Serve catalog data for UNSA, IUS, SSST and IBU through Fastify, backed by PostgreSQL. University detail requests should resolve a university by its slug and return the corresponding faculties and programs. Each university owns its forum threads. Show the author’s display name and role on questions and replies, with one list of replies per thread.

Support program comparison, saved quiz results and anonymous survey feedback. The planned Q&A service uses catalog entries to answer questions in the chosen language and link to relevant pages. Keep model credentials on the backend and chat history in the open session only.

## Planned authentication and access control

The current [authentication routes](../src/modules/auth/auth.routes.ts) are mounted at `/api/auth`. See the [auth contract](../src/contracts/auth.ts) for accepted registration fields and roles.

The endpoints below use `/api/auth`. The original MVP proposal called for Argon2 or bcrypt, `@fastify/session` and `Secure` cookies over HTTPS.

| Endpoint | Behaviour |
| --- | --- |
| `POST /register` | Return `201` JSON with the public user, `verificationRequired`, and `emailDelivery`; store terms acceptance; create no session or auth cookies. Accept only `user` and `student` self-registration roles. |
| `POST /verify-email` | Consume a single-use hashed token transactionally and return `{ verified: true }`; create no session. |
| `POST /resend-verification` | Return generic `202 { accepted: true }` for syntactically valid emails, with cooldown and enumeration-safe behavior. |
| `POST /login` | Verify the password before disclosing pending/suspended state, then set HTTP-only session and auth-token cookies. |
| `POST /logout` | Revoke the session and clear both cookies, including for stale account sessions. |
| `GET /me` | Return the signed-in user and role. |

The canonical private profile/dashboard API is mounted at `/api/users`: `GET/PATCH /me` returns or updates the owner profile, and `GET /me/posts`, `/me/replies`, and `/me/bookmarks` return owner-only paginated content. Saved quiz results remain nested in `GET /api/users/me` as `savedQuiz.quizResults`; no separate quiz-results route exists. Hidden/rejected/deleted content is excluded server-side. The frontend settings UI is not yet wired to `PATCH /api/users/me`.

Registration terms are stored as `termsAcceptedAt` and `termsVersion`. Local/default configuration keeps `EMAIL_VERIFICATION_ENABLED=false` and accepts SMTP placeholders; staging/production must provide real `APP_PUBLIC_URL` and SMTP variables before enabling verification.

| Role | Access |
| --- | --- |
| Guest | Browse, compare, take the quiz, submit anonymous feedback and read forums. |
| High school student | Save quiz results, bookmark programs and post questions. |
| University student, alumni, EIF (expert in field) | Same member features, plus answer questions. Roles are self-declared until the team chooses a verification method. |
| Admin | Manage catalog entries, add new universities, programs and features, moderate university forums and review survey summaries. |
| Super Admin | Assign/Delete admin access internally. |

Enforce permissions on the server for every forum write and restrict private dashboard data to its owner. Only admins/super admin can moderate. Verification and document uploads are deferred.

**Cookies.** Account language preferences are stored in `User.locale`. If optional cookies are introduced, let users accept, decline and change that choice before those cookies are set.
