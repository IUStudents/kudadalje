# Task 13 — University discussions and public profiles

**Implemented and verified locally · 25 December 2026 (`feat/forum-replies`) · Updated 26 December 2026 (`feat/uni-full-api`, isolated fixtures only; staging/Cloudflare proof pending)**

A student can ask a question, another member can reply, and both can find their contributions on the dashboard. Deleting the question preserves the reply under a closed discussion. [Task 12](ForumQuestions.md) and [Step 12.5](Step12.5.md) describe the earlier demo. Its tab-local data is neither read by the live forum nor uploaded.

## Release prerequisites

1. Apply all forum migrations before rolling out the API: [20261225132000_forum_questions](../../backend/prisma/migrations/20261225132000_forum_questions/migration.sql), [20261226140000_forum_reply_delete](../../backend/prisma/migrations/20261226140000_forum_reply_delete/migration.sql) (`Reply.deletedAt` and updated body check), and [20261226140100_forum_cache_purge_outbox](../../backend/prisma/migrations/20261226140100_forum_cache_purge_outbox/migration.sql) (transactional purge outbox).
2. Deploy the backend before the frontend. Both use the unversioned API. Keep `PUBLIC_CATALOG_CACHE_ENABLED=false` and `PUBLIC_FORUM_CACHE_ENABLED=false` until staging Cloudflare Cache Rules, `PUBLIC_API_ORIGIN`, `CLOUDFLARE_ZONE_ID`, `CLOUDFLARE_CACHE_PURGE_TOKEN`, and Fastify `trustProxy` are verified per the [edge runbook](../../backend/ai/kudadalje-agent-docs/progress/feat/universities-ssr-plan/edge-runbook.md). [Task 14](ForumVoting.md) adds the voting response and removal endpoints. Reporting and staff interfaces are unchanged.
3. Verify that `unsa`, `ius`, `ssst` and `ibu` exist as reviewed, published, non-deleted universities. Do not automatically publish unreviewed imports or write synthetic test fixtures to production.
4. Confirm the student journey, split public/private caching, and single-file purge behavior on staging with two accounts and disposable test fixtures. Missing, draft, deleted or archived universities return `404` on detail/forum endpoints.

## API and persistence

[Fastify routes](../../backend/src/modules/forum/forum.routes.ts) and [Zod contracts](../../backend/src/contracts/forum.ts) use these paths relative to `/api/forum`. Public content projections are strictly separated from private viewer-aware routes:

| Method | Path | Scope & Behavior |
| --- | --- | --- |
| GET | `/public/universities/:slug/questions` | **Public content projection (session-free, cache-gated):** all visible main question text/revisions, recent first, no query params, no scores/counts/author profiles/viewer votes. |
| GET | `/public/questions/:id/replies` | **Public content projection (session-free, cache-gated):** all visible replies for one root question, oldest first, no query params, no scores/author profiles/viewer votes. |
| POST | `/universities/:slug/discussion-state` | **Private (`private, no-store`):** bounded batch (max 100 combined IDs) returning live `replyCount`, `score`, `viewerVote`, `author`, `canEdit`/`canDelete`/`canReply`/`canVote`, and `notices` for closed deleted questions. |
| GET | `/universities/:slug/questions` | **Private (`private, no-store`):** legacy paginated viewer-aware question list (20 per page by default). |
| POST | `/universities/:slug/questions` | **Private (`private, no-store`):** authenticated question. Enqueues exact purge for `F(slug)` on commit. |
| GET | `/questions/:id` | **Private (`private, no-store`):** resolve a direct link, including the university slug. |
| PATCH | `/questions/:id` | **Private (`private, no-store`):** author submits title, body and revision. Stale revision returns `409` (`stale_question`). Changed text enqueues `F(slug)`; no-op enqueues nothing. |
| DELETE | `/questions/:id` | **Private (`private, no-store`):** author clears attribution and text, locks the thread, receives updated question, and enqueues `F(slug)` only. |
| GET | `/questions/:id/replies` | **Private (`private, no-store`):** legacy viewer-aware flat replies list. |
| POST | `/questions/:id/replies` | **Private (`private, no-store`):** authenticated trimmed plain text, 1–2,000 characters, optional visible `parentId` (depth 0–5). Enqueues `R(questionId)` only. |
| DELETE | `/replies/:id` | **Private (`private, no-store`):** authenticated reply author clears `authorId`/`body`, sets `deletedAt` and `status = 'hidden'`, clears matching `acceptedReplyId`, preserves descendants, allowed even in closed/locked threads, returns `200 { id, questionId }`, and enqueues `R(questionId)` only. |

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
- [x] **Split public/private UI (`feat/uni-full-api`, verified locally):** [University forum](../src/components/universities/UniversityForum.tsx) fetches the single public question feed (`F(slug)`) after hydration, reveals 20 cards at a time locally, and batches live metadata via private `discussion-state` (scoped per viewer/guest under `["forum", ...]`). Expanding a thread lazily fetches `R(id)` without refetching sibling threads or catalog data.
- [x] **Author reply deletion & scoped refresh (`feat/uni-full-api`, verified locally):** Reply authors can delete their own visible replies (gated on live `canDelete`, including inside closed/locked threads) with confirmation, focus return, descendant preservation, and dashboard Replies invalidation. Committed mutations immediately reconcile UI state, force one fresh read (`cache: "reload"`) of only the affected public URL after confirmed purge, and preserve committed patches with a localized pending-refresh notice when `X-Cache-Refresh: pending` is returned.
- [x] Bosnian and English notices describe public posting, profile visibility, CSV export and retained text after account deletion. [Task 14](ForumVoting.md) added voting on questions and nested replies. Reply editing and notifications remain outside this feature.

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

- [ ] Verify published university coverage, two-account flow, Cloudflare Cache Rules (`MISS`/`HIT`), single-file purge matrix, and Fastify `trustProxy` on staging per the [edge runbook](../../backend/ai/kudadalje-agent-docs/progress/feat/universities-ssr-plan/edge-runbook.md).
- [ ] Manually verify announcements and focus with a screen reader in both languages.
