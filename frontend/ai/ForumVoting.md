# Task 14 — Forum voting

**Implemented and verified locally · 25 December 2026 (`feat/forum-replies`) · Updated 26 December 2026 (`feat/uni-full-api`, isolated fixtures only; staging proof pending)**

[Task 13](ForumReplies.md) provides the discussion tree and authenticated posting. [ForumVote](../src/components/universities/ForumVote.tsx) provides the same controls on questions and replies at all depths. The question and nested Reply actions use matching type, spacing and 44 px minimum targets.

## Member experience

**Task 14.1** places voting below the divider on the right of each question and reply. The reply count and Reply action stay on the left. Authors can open the three-dot button below the date on their open questions to edit or delete them. Escape, moving focus outside and clicking elsewhere dismiss the dropdown. Dashboard actions remain inline.

- The number between the arrows is upvotes minus downvotes. Scores can be zero or negative. The selected arrow has a filled icon, a contrasting background and `aria-pressed`.
- Select the opposite arrow to switch, or the same arrow to remove a vote. A pending change updates the displayed score immediately and blocks a second submission on that contribution. Failure restores the previous display and shows a localized message.
- Guests see the score. Selecting an arrow leads to sign-in and returns to the same university, faculty, question and optional nested reply. They then choose a vote explicitly. Login casts no vote and opens no editor.
- Authors see their scores with disabled controls. Locked or deleted discussions are read-only. Scores do not change the order of questions or replies. Voting leaves expanded discussions and drafts intact.

## API and persistence

The [Fastify routes](../../backend/src/modules/forum/forum.routes.ts) and [response contracts](../../backend/src/contracts/forum.ts) apply under `/api/forum`. The two targets are `/questions/:id/votes` and `/replies/:id/votes`.

| Request | Result |
| --- | --- |
| POST with `{"voteValue":1}` or `{"voteValue":-1}` | Set or switch the authenticated member’s vote. Repeating the same value leaves the score unchanged. |
| DELETE without a body | Remove the member’s vote. Repeating a removal is safe. |
| Both write responses | HTTP 200 with `score` and `viewerVote`. POST previously returned 204. |
| Legacy private question list, question detail and reply list | Each item includes `score` and the current viewer’s `viewerVote` of 1, −1 or null. Guests receive null. All private forum responses use `private, no-store` caching. |
| Split public content & `POST /universities/:slug/discussion-state` | Public `GET /api/forum/public/...` projections never include `score` or `viewerVote`. Live scores, `viewerVote`, and `canVote` are fetched exclusively through private `discussion-state` (`private, no-store`). |

The [repository](../../backend/src/modules/forum/forum.repository.ts) checks publication, author and discussion state inside a transaction. Invalid input returns 400, missing authentication 401, self-voting 403, unavailable content 404 and closed discussions 409. Existing composite keys allow one vote per member and target. Existing PostgreSQL triggers update the net score. Votes enqueue **zero** public cache purges. Task 14 requires no schema migration.

[Forum private queries](../src/lib/forum/api.ts) (`["forum", ...]`) are scoped to the viewer and cleared on account change, while shared public content caches (`["forum-public", ...]`) never store votes or viewer fields. Successful votes update private state in place and mark the relevant dashboard tab stale; `403`/`404`/`409` vote errors refresh only private `discussion-state` without refetching public `F(slug)` or `R(questionId)` keys. Other sessions see changes on their next private state fetch.

## Verification and release

- Backend client generation, typecheck, build and 153 tests passed against a disposable PostgreSQL 18 database and Redis. Checks include simultaneous votes, switch and removal, guest reads, ownership, moderation and hidden universities.
- Frontend Biome, typecheck, build, 27 Vitest tests, 60 Node tests and the concurrent SSR check passed.
- Task 14.1 checks at 360, 768 and 1440 px cover vote placement below the divider and menu placement below the date. The browser test checks author access, outside clicks, keyboard dismissal, focus after cancellation and confirmed deletion.
- Run [voting](../tests/forumVoting.browser.mjs) and [discussion](../tests/forum.browser.mjs) separately with fresh [disposable forum fixtures](ForumReplies.md#verification). Chrome checks cover matching Reply dimensions, keyboard voting, rollback, duplicate presses, account changes, guest return, nested navigation, pagination and closed discussions.
- Deploy the API before the frontend. Verify a guest and two separate members on staging and check screen-reader announcements in Bosnian and English. The current Prisma PostgreSQL adapter emitted an overlapping-query deprecation warning during testing. Recheck compatibility before upgrading to pg 9.

Vote sorting, reputation, notifications and moderation interfaces remain separate work.
