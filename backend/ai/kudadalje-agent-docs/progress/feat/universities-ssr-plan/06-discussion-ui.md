# 06 · Discussion UI, scoped refresh and reply deletion

[Source plan, approval and checks](universities-ssr-plan.md) · **Start:** Phase 5 passed, Phase 6 explicitly approved. **End:** both languages use the same public discussion GETs, with independent private metadata. No live edge changes.

## Tasks

- [ ] **`frontend/src/lib/forum/api.ts`, `frontend/src/lib/publicApi.ts`** — add typed public content calls using Phase 2's public helper. Key TanStack Query by `['forum-public','feed',slug]` and `['forum-public','replies',questionId]` only. Use ordinary browser cache on reads; avoid extending HTTP freshness with a second 15-second timer starting on an aged response. Keep existing private `requestJson` for writes and the Phase 4 state batch. Scope private state by viewer or guest, university and sorted visible ID sets; drop old viewer data on login/logout. Never merge it into the public cache. Cancel obsolete requests on navigation.
- [ ] **`frontend/src/components/universities/UniversityForum.tsx`** — replace viewer-keyed infinite content queries with the single `F(slug)` query after hydration. Merge fresh notice markers by ID and creation order, then display 20 at a time. Load additional cards locally. Batch current metadata for visible items and open threads, chunking only at the validated limit. Do not request all reply lists to get counts. Reconcile by ID, skip hidden/deleted content and prevent stale responses from reviving it. Render safe disabled controls and a localized retry on state failure, never a previous viewer's permissions.
- [ ] Preserve `#<question-id>` and `?question=<id>#reply-<id>` navigation, including off-screen targets. Reveal the target once; resolve exceptional stale/missing links through the existing **private** single-question lookup if needed, checking the university. No per-card single-question GET. Preserve `#forum`, faculty search, login intent and drafts across locale/tab changes.
- [ ] **`frontend/src/components/universities/ForumThreadCard.tsx`** — fetch `R(id)` only on expansion, direct reply navigation or successful posting. A zero-count thread still needs a way to open/retry. Use live metadata for collapsed counts, the visible list for expanded counts, and the existing `replyTree` rules. Keep nesting, unknown-parent handling, focus, pending/error and closed-thread behavior. Opening B must not refetch A. Do not force-load content solely to render a count.
- [ ] **`frontend/src/components/universities/ForumThreadReply.tsx`, `frontend/src/components/universities/QuestionManagement.tsx`, `frontend/src/components/universities/ForumQuestionForm.tsx`** — integrate owner-only reply delete with accessible confirmation, pending guard, cancellation, focus return and localized failure. Reuse existing question create/edit/delete flows. Keep the shared dashboard question manager working. Preserve surviving children, the five-level reply limit, existing keyboard submission, login returns and draft recovery. Hide write actions when live state disallows them. Server remains authoritative.
- [ ] **`frontend/src/components/universities/ForumVote.tsx`, `frontend/src/lib/forum/api.ts`** — keep votes and score changes in private metadata; adapt `applyVote`, `refreshForum` and `reconcile` or their callers so they never invalidate a common public prefix. Refresh only the affected private state and existing owner dashboard entries where necessary. Avoid the old reply-count increment logic when a current absolute count is available.
- [ ] **`frontend/content/locale/bs/universityDetail.json`, `frontend/content/locale/en/universityDetail.json`** — add matching labels for delete, confirm, cancellation, pending refresh, unavailable content, error and retry. Render user text verbatim as plain text, not translated HTML.

## Read-your-write behavior

| Event | Immediate change | Public revalidation allowed |
| --- | --- | --- |
| Question create/edit/delete | Project returned content into the feed or remove deleted text; reconcile live notice, focus and dashboard | `F(slug)` only |
| Reply create/delete | Insert/remove by ID in that root, preserve children, refresh count and notice, open/focus posted reply | `R(root)` only |
| Vote, language switch, tab change | Update private selection or UI only | None caused by that action |

- [ ] Cancel stale in-flight queries before applying a committed mutation. Strip private fields before updating shared content. Use exact keys and **one** forced fresh browser read of the unchanged URL after confirmed purge (e.g. fetch `cache: 'reload'`), not a timestamp or random query. Verify behavior against staging: refreshing a TanStack key alone may still serve the browser's old copy. Do not both auto-refetch and manually refetch the same key.
- [ ] If delivery is pending or a stale edge response races the write, retain the committed patch/removal until confirmed by a fresh response. Use a bounded private reconciliation on demand and a retry affordance; never automatically resubmit the write. Maintain a clear distinction between “write failed” and “saved, refresh pending.” No background polling.

## Verify

- [ ] Capture browser network requests with normal caching. Cold university view: one public feed, separate private state, no eager reply GETs. Expand A and B: one distinct URL each. Load more: no paginated public feed request. Post/delete a nested reply in A: no `F` or `R(B)` request. Post/delete a question: no unchanged reply request. Distinguish private state requests from public content GETs in the report.
- [ ] Try guest and two accounts, logout/login, opposing votes, failed and pending writes, direct links, 21+ questions, closed notices, last-reply removal, hidden parent, stale GET racing a write, drafts, login return and dashboard edits. Confirm no personal data in shared query entries or one account's controls in another. Test 360px and desktop, both languages, keyboard/focus and screen-reader announcements.
- [ ] Run the source-plan frontend checks. Attach sanitized per-operation request counts and the confirmed UI result, not just screenshots.

**Required evidence:** a sanitized network trace and interaction results for both languages.

**STOP:** Report Phase 6 only. Wait for explicit approval of [Phase 7](07-edge-acceptance.md).
