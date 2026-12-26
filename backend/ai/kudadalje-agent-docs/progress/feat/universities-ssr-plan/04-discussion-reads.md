# 04 · Separate public discussion content from live state

[Source plan, approval and checks](universities-ssr-plan.md) · **Start:** Phase 3 passed, Phase 4 explicitly approved. **End:** independently cacheable read contracts alongside the existing, unchanged private APIs. No production caching, writes or UI cutover yet.

## Why three data shapes?

An article containing `replyCount`, `lastActivityAt`, a viewer's vote or an author's current profile would change without a question write. Caching that shape for a month would force broad invalidation or expose another user's state. Cache text and stable identifiers only. Fetch volatile fields with one bounded state request per displayed batch, not one per card. A warm public hit avoids reading content rows at the origin; the private state lookup **still** requires current data.

| Endpoint relative to `/api/forum` | Return and order | Cache |
| --- | --- | --- |
| `GET /public/universities/:slug/questions` | `{universitySlug, items:[{id,title,body,revision,createdAt,editedAt}]}`. Visible, non-deleted questions only; newest `createdAt`, then ID descending. No replies, totals, activity sort or viewer data. | `F(slug)` |
| `GET /public/questions/:id/replies` | `{questionId, items:[{id,questionId,parentId,depth,body,createdAt}]}`. Visible replies for that root only, oldest `createdAt`, then ID ascending, including descendants. | `R(id)` |
| `POST /universities/:slug/discussion-state` (read-only batch) | `{questionIds,replyIds,includeNotices}` → visible metadata keyed by ID: current author projection, score, `viewerVote`, counts, lock, activity, pin and permissions as needed, plus closed notices when requested. No text bodies. | `private, no-store` for guests and signed-in users |

## Tasks

- [x] **`backend/src/contracts/forum.ts`** — define strict new request/response schemas, UUID/slug validation, ISO timestamps and explicit allowlists. Reject duplicate/unknown URL parameters for public GETs. Validate and deduplicate private IDs with a fixed combined limit (e.g. 100 per batch); allow an empty ID set to request notices. Notices are minimal `{id,createdAt,deletedAt,replyCount}` markers with no former text or attribution. Keep existing private contracts compatible.
- [x] **`backend/src/modules/forum/forum.repository.ts`** — select public fields only. Require the university to be published and not deleted. For replies reuse the existing readable question predicate (including a deleted, locked question with visible replies). Preserve chronological order and visible children of a hidden parent. Use explicit public projections rather than querying viewer votes and stripping them afterward.
- [x] In that repository, scope private batches to the requested university and readable parents, select only currently allowed metadata and this principal's votes, and avoid per-item queries. Return metadata **only** for currently visible, non-deleted requested IDs, plus deleted-question notices **only** for visible locked tombstones with positive trigger-maintained counts (fetched independently of the supplied IDs). Make the presence/absence contract explicit: for any ID the client requested in `discussion-state`, absence from `questions` + presence in `notices` means author-deleted (suppress stale title/body from `F`); absence from both means deleted or hidden (hide it). Never resurrect a deleted body when merging a stale browser response. Distinguish an empty published university or readable thread (`200` with `[]`) from an unavailable one (`404`, no-store).
- [x] **`backend/src/modules/forum/forum.mapper.ts`, `backend/src/modules/forum/forum.service.ts`** — map strict DTOs, preserve original submission text and existing inactive/deactivated-author policy for live metadata. No viewer, locale, authorship or sort parameter can alter the public bytes. No client-provided viewer ID. For guests, votes are null and author-only controls are disabled. Apply the existing validation, rate limits and role rules to private state.
- [x] **`backend/src/modules/forum/forum.routes.ts`, `backend/src/lib/public-cache.ts`, `backend/src/plugins/session.ts`** — handle two existing Fastify hook subtleties explicitly: (1) `forumRoutes`'s `preHandler` sets `private, no-store` and calls `app.requireAuth` on all `GET`/`HEAD` requests when `req.session` exists—register the two new `/public/*` GETs in an isolated encapsulated sub-plugin without `requireAuth`, and skip `sessionPlugin` for the four canonical public GETs (matching `/health`) so stray or inactive-account session cookies never hit Redis, emit `Set-Cookie` or return `401` on public routes; (2) `POST /universities/:slug/discussion-state` is a `POST`, so the existing `GET`/`HEAD`-only hook will **not** populate `req.principal`—explicitly run `if (req.session) await app.requireAuth(req, reply)` on that route so signed-in viewers get validated state and revoked/inactive sessions fail closed. Allow only the two new successful public GETs to opt into the source-plan headers with the forum gate enabled. Keep `/questions/:id`, existing paginated reads and dashboard paths private. Note Fastify's `trustProxy` setting and global 120 req/min rate-limit bucket behind Caddy before staging traffic.

## Verification

- [x] **`backend/test/integration/forum.public-reads.test.ts` (new; under `test/integration` to match Vitest discovery)** — compare serialized public bodies for guest and two members with opposite votes and locale cookies (including requests carrying session cookies for active and inactive accounts). Verify identical results and absence of votes, ownership, counts, author data and cache-affecting variants. Check private batches show correct per-user votes, fail closed on inactive sessions, and never expose another university's IDs or hidden data.
- [x] Fixtures: more than 20 questions, equal timestamps, different universities, nested replies, hidden parent, deleted author, unavailable university, locked question, closed notice, last visible reply removed. Verify new reply changes `R` and private state, **not `F` bytes**. Deleting the last reply must remove a notice through live state without changing `F`. Measure full-feed bytes, query count and latency with realistic volume; record an agreed rollout limit or flag it as unresolved.
- [x] Assert enabled GET headers `public, max-age=15, s-maxage=2592000`, disabled behavior, 400/404/429 safety, no private caching and no regression to existing author, voting or pagination endpoints. Run source-plan backend checks. Keep the deployed gate off until Phase 7.

**Required evidence:** redacted public/private contract comparisons and stable feed digests before and after a reply.

**STOP:** Report Phase 4 only. Wait for explicit approval of [Phase 5](05-writes-and-purge.md).

## Phase 4 implementation evidence · 26 December 2026

Owner approved Phase 4 and isolated backend verification. Changed files: `backend/src/lib/public-cache.ts`, `backend/src/plugins/session.ts`, `backend/src/contracts/forum.ts`, `backend/src/modules/forum/forum.repository.ts`, `backend/src/modules/forum/forum.mapper.ts`, `backend/src/modules/forum/forum.service.ts`, `backend/src/modules/forum/forum.routes.ts`, and `backend/test/integration/forum.public-reads.test.ts` (new). No writes, purge outbox, frontend, or Cloudflare changes.

- **Checks (ephemeral PostgreSQL 18 `forum_phase4_test`, 10 migrations applied, container disposed via `trap`):**
  - `npx @biomejs/biome check` (8 touched files): **passed**, 0 errors/warnings, exit 0.
  - `npm run typecheck` and `npm run build`: **passed**, exit 0.
  - `npm test -- test/integration/forum.public-reads.test.ts`: **4/4 passed**, exit 0.
  - `npm test -- test/integration/forum.test.ts`: **6/6 passed**, exit 0.
  - `npm test -- test/integration/catalog.universities.test.ts`: **4/4 passed**, exit 0.
  - `npm test -- test/unit`: **19/19 files, 176/176 tests passed**, exit 0.
- **Public vs. private contract comparison (redacted):**
  - `GET /api/forum/public/universities/<slug>/questions` → `{ universitySlug, items: [{ id, title, body, revision, createdAt, editedAt }] }` (23 fixture questions in <= 2 queries, identical bytes across guest, Member 1, Member 2, and suspended cookie with 0 session-store lookups and no `Set-Cookie`).
  - `GET /api/forum/public/questions/<id>/replies` → `{ questionId, items: [{ id, questionId, parentId, depth, body, createdAt }] }` (preserves visible child of hidden parent and readable tombstone replies).
  - `POST /api/forum/universities/<slug>/discussion-state` → `{ universitySlug, questions: { [id]: { revision, editedAt, author, score, viewerVote, replyCount, lastActivityAt, lockedAt, pinnedAt, canEdit, canDelete, canReply, canVote } }, replies: { [id]: { questionId, author, score, viewerVote, canReply, canVote, canDelete } }, notices: [{ id, createdAt, deletedAt, replyCount }] }` (zero text bodies; omits hidden, deleted, and other-university IDs; fails closed with `401` on suspended session; `onSend` ensures `private, no-store` even on `400` validation failures).
- **Stable digest proof:** `sha256(F(U))` remained byte-for-byte identical before and after creating a new reply on `mainQuestionId` AND after hiding the last visible reply on `tombstoneQuestionId`, while `R(Q)` updated, `discussion-state` reflected `replyCount = 2` and dropped the closed notice, and `R(tombstone)` transitioned to `404 private, no-store`.
- **Volume & rollout limit note:** 23 questions serialize cleanly in 2 DB queries (~4 KB); an explicit production full-feed payload limit (e.g. alert/review above 500 KB uncompressed or ~1,000 visible questions per university) remains an operational threshold to confirm before enabling `PUBLIC_FORUM_CACHE_ENABLED=true` in Phase 7. `PUBLIC_FORUM_CACHE_ENABLED` remains default-off (`false`).

**Phase result: Phase 4 checks passed in the isolated fixture environment.** Stop and wait for explicit approval of [Phase 5](05-writes-and-purge.md).
