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

- [ ] **`backend/src/contracts/forum.ts`** — define strict new request/response schemas, UUID/slug validation, ISO timestamps and explicit allowlists. Reject duplicate/unknown URL parameters for public GETs. Validate and deduplicate private IDs with a fixed combined limit (e.g. 100 per batch); allow an empty ID set to request notices. Notices are minimal `{id,createdAt,deletedAt,replyCount}` markers with no former text or attribution. Keep existing private contracts compatible.
- [ ] **`backend/src/modules/forum/forum.repository.ts`** — select public fields only. Require the university to be published and not deleted. For replies reuse the existing readable question predicate (including a deleted, locked question with visible replies). Preserve chronological order and visible children of a hidden parent. Use explicit public projections rather than querying viewer votes and stripping them afterward.
- [ ] In that repository, scope private batches to the requested university and readable parents, select only currently allowed metadata and this principal's votes, and avoid per-item queries. Return deleted-question notices **only** for visible locked tombstones with positive trigger-maintained counts; fetch them independently of the supplied IDs. Never resurrect a deleted body when merging a stale browser response. Distinguish an empty published university or readable thread (`200` with `[]`) from an unavailable one (`404`, no-store).
- [ ] **`backend/src/modules/forum/forum.mapper.ts`, `backend/src/modules/forum/forum.service.ts`** — map strict DTOs, preserve original submission text and existing inactive/deactivated-author policy for live metadata. No viewer, locale, authorship or sort parameter can alter the public bytes. No client-provided viewer ID. For guests, votes are null and author-only controls are disabled. Apply the existing validation, rate limits and role rules to private state.
- [ ] **`backend/src/modules/forum/forum.routes.ts`, `backend/src/lib/public-cache.ts`** — the forum currently sets `private, no-store`. Retain that default. Allow only the two new successful GETs to opt into the source-plan headers with the forum gate enabled. Check hook ordering and actual outgoing headers: no `Set-Cookie`, no session-dependent response, no shared errors or writes. Keep `/questions/:id`, existing paginated reads and dashboard paths private. Do not globally disable authentication or replace the session plugin.

## Verification

- [ ] **`backend/src/modules/forum/forum.public-reads.test.ts` (new)** — compare serialized public bodies for guest and two members with opposite votes and locale cookies. Verify identical results and absence of votes, ownership, counts, author data and cache-affecting variants. Check private batches show correct per-user votes and never expose another university's IDs or hidden data.
- [ ] Fixtures: more than 20 questions, equal timestamps, different universities, nested replies, hidden parent, deleted author, unavailable university, locked question, closed notice, last visible reply removed. Verify new reply changes `R` and private state, **not `F` bytes**. Deleting the last reply must remove a notice through live state without changing `F`. Measure full-feed bytes, query count and latency with realistic volume; record an agreed rollout limit or flag it as unresolved.
- [ ] Assert enabled GET headers `public, max-age=15, s-maxage=2592000`, disabled behavior, 400/404/429 safety, no private caching and no regression to existing author, voting or pagination endpoints. Run source-plan backend checks. Keep the deployed gate off until Phase 7.

**Required evidence:** redacted public/private contract comparisons and stable feed digests before and after a reply.

**STOP:** Report Phase 4 only. Wait for explicit approval of [Phase 5](05-writes-and-purge.md).
