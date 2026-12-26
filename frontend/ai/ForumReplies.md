# Task 13 — University discussions and public profiles

**Implemented and verified locally · 25 December 2026 · `feat/forum-replies`**

A student can ask a question, another member can reply, and both can find their contributions on the dashboard. Deleting the question preserves the reply under a closed discussion. [Task 12](ForumQuestions.md) and [Step 12.5](Step12.5.md) describe the earlier demo. Its tab-local data is neither read by the live forum nor uploaded.

## Release prerequisites

1. Apply [the migration](../../backend/prisma/migrations/20261225132000_forum_questions/migration.sql) before rolling out the API. It preserves existing IDs and reply relationships, adds content revisions and edit and deletion timestamps, and replaces the question length checks.
2. Deploy the backend before the frontend. Both use the unversioned API. [Task 14](ForumVoting.md) adds the voting response and removal endpoints. Reporting and staff interfaces are unchanged.
3. Verify that `unsa`, `ius`, `ssst` and `ibu` exist as reviewed, published, non-deleted universities. [Catalog imports](../../backend/prisma/catalog/README.md) create drafts. The synthetic seed uses different slugs. Do not automatically publish imports or load test fixtures on staging.
4. Confirm the student journey on staging with two accounts. Missing, draft, deleted or archived universities have an unavailable forum notice. The local university catalog remains usable.

## API and persistence

[Fastify routes](../../backend/src/modules/forum/forum.routes.ts) and [Zod contracts](../../backend/src/contracts/forum.ts) use these paths relative to `/api/forum`.

| Method | Path | Behavior |
| --- | --- | --- |
| GET | `/universities/:slug/questions` | Visible questions, 20 per page by default. The UI requests recent first, with ID as a tie-breaker. |
| POST | `/universities/:slug/questions` | Authenticated question. Trim the required title (150 maximum) and optional body (3,000 maximum, empty by default). |
| GET | `/questions/:id` | Resolve a direct link, including the university slug. |
| PATCH | `/questions/:id` | Author submits title, body and revision. A stale revision returns 409 and `stale_question`. Unchanged text preserves the revision and edited timestamp. |
| DELETE | `/questions/:id` | Author clears attribution and text, locks the thread and receives the updated question. |
| GET | `/questions/:id/replies` | All visible replies in chronological order, oldest first, then ID. |
| POST | `/questions/:id/replies` | Authenticated, trimmed plain text, 1–2,000 characters. Omit `parentId` for a direct reply. For a nested reply, send the visible parent’s ID in the same question. The server assigns depth 0 through 5. |

- [x] All six authenticated roles can ask and answer. The server enforces ownership, publication, visibility and thread availability. Guests can read.
- [x] PostgreSQL locks serialize competing edits, replies and deletions. The existing trigger maintains visible reply counts and last activity. The application does not increment database counts.
- [x] Author deletion is independent of moderation status. A deleted question is visible only as a closed notice while visible replies remain. It disappears from Posts. Reply authors retain their contributions. Deleting an account detaches its authorship while retaining the text.
- [x] `GET /api/users/profile/:username` returns a limited profile or a members-only notice for guests. Forum labels show a first name, surname initial and localized role. The profile link retains the originating university, faculty, question and optional reply. Unavailable authors have no name, role or link.

## Frontend behavior

- [x] [University forum](../src/components/universities/UniversityForum.tsx) loads through [TanStack Query](../src/lib/forum/api.ts) after hydration. Replies start collapsed and load on expansion, direct navigation or successful posting. The forum provides localized empty, loading, retry and unavailable states.
- [x] One question or reply editor can be active at a time. Keep drafts during faculty and language changes and recoverable errors. Escape or Cancel prompts before discarding changes. Enter inserts a newline. Ctrl/Cmd + Enter submits a reply. Pending writes cannot be submitted again.
- [x] Login returns to the validated university and intended composer, including a selected parent reply. Ordinary sign-in keeps its dashboard destination. A bookmark intent takes priority.
- [x] **Task 13.1** groups visible replies by parent, oldest siblings first. A visible reply whose parent is hidden starts its own branch. Direct replies can have five nested levels. Closed discussions and replies at depth five have no Reply action.
- [x] Each inline editor opens below its target. Cancel returns focus to that target’s action. Posting expands the discussion and focuses the new reply. While editing a nested reply, the thread stays expanded. Narrow screens use smaller indents.
- [x] Load more questions requests another 20 questions. Expanding a question fetches its full visible reply list, including descendants. The count includes all levels.
- [x] Dashboard Posts uses the shared question editor and deletion dialog. Replies links to the exact contribution. Changes invalidate the owner’s Posts and Replies across locales. Public submissions keep their original text.
- [x] Question links use `/universities/ius#<question-id>`. Reply links use `/en/universities/ius?question=<question-id>#reply-<reply-id>`. Off-page targets use the single-question endpoint and appear once. Missing targets get a localized notice.
- [x] Bosnian and English notices describe public posting, profile visibility, CSV export and retained text after account deletion. [Task 14](ForumVoting.md) added voting on questions and nested replies. Reply editing, deletion and notifications remain outside this feature.

## Verification

The [frontend tracker](kudadalje-agent-docs/progress/feat/forum-replies.md) and [backend tracker](../../backend/ai/kudadalje-agent-docs/progress/feat/forum-replies.md) record the runs. No shared database or deployment was changed.

| Check | Local result |
| --- | --- |
| Prisma generation, backend typecheck and build | Passed. All eight migrations applied to disposable PostgreSQL 18. |
| Backend Vitest | 145 passed, including publication, ownership, stale revisions, reply visibility, concurrent writes and account deletion. |
| Frontend Biome CI, typecheck and production build | Passed |
| Frontend tests | 15 Vitest and 60 Node tests passed. One additional concurrent SSR check passed. |
| [Chrome integration](../tests/forum.browser.mjs) | Three accounts, 360/768/1024/1440px, light and dark, BS and EN. Covered nested guest return, all five indent levels, cancel and post focus, profile and dashboard returns, failed submission and retry, conflicting edits, page-two links and deletion preserving nested replies. |

The three browser sessions share the loopback address. After the pagination test, the suite uses the API rate-limit headers to wait for a fresh request window if necessary. Allow an extra minute for this step.

For a repeat run, use a disposable database named `forum_test` with all migrations applied and a separate Redis instance. Point `DATABASE_URL_TEST` at this database for backend integration tests. Load the [four-university fixture](../../backend/test/fixtures/forum.sql) only there. Serve the built frontend and API on the same loopback origin with email verification disabled for synthetic accounts. From `frontend/` run `node --test tests/forum.ssr.mjs` after building. Set `FORUM_TEST_URL` to the isolated origin (127.0.0.1), make Playwright available to Node and run `node --test tests/forum.browser.mjs` with Chrome installed. This creates test accounts and posts.

### Remaining release checks

- [ ] Verify published university coverage and the two-account flow on staging.
- [ ] Manually verify announcements and focus with a screen reader in both languages.
