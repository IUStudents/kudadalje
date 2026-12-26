# University directory, faculty programs and independently cached discussions

**Status: Phases 1–6 verified in isolated fixtures; Phase 7 runbook, blueprints and baseline checks completed, but live staging/Cloudflare acceptance is BLOCKED pending separate environment-owner approval and pre-staging prerequisites (Fastify `trustProxy`, staging `.env`).** Paths in this set are relative to the repository root. Each numbered file is a work order, not permission to execute it.

> **STOP — explicit approval is mandatory for every phase.** Start only the phase the user names, including Phase 1. After its checks, report the evidence and stop. **Never start a subsequent phase without fresh, explicit user approval**, even after a successful check. Approval to plan, fix a phase, run checks, or review the result is not approval to continue. Do not combine phases, commit, push, migrate a live database, deploy, or change a Cloudflare zone on implied permission.

## Execution order

| Phase | Deliverable | Exit evidence |
| --- | --- | --- |
| [01 · Public catalog API](01-catalog-api.md) | One complete directory and one localized university tree | Database fixtures, serialized responses, headers and query counts |
| [02 · Locale and SSR directory](02-directory-ssr.md) | Correct first HTML and real cards, including beyond row 20 | URL/cookie matrix, raw HTML and navigation trace |
| [03 · Detail and faculty tabs](03-detail-and-tabs.md) | University facts, faculties and programs from one GET | Deep links, tab behavior, network trace and accessibility |
| [04 · Split discussion reads](04-discussion-reads.md) | One public question feed, one public reply list per question, separate private state | Payload isolation, ordering, counts and tombstone tests |
| [05 · Writes and exact purges](05-writes-and-purge.md) | Reply deletion and reliable, post-commit invalidation for all writers | Transaction, failure, retry and exact-URL tests |
| [06 · Discussion UI](06-discussion-ui.md) | Lazy replies, fresh writes and no unrelated refetches | Browser request matrix, privacy and interaction checks |
| [07 · Cloudflare and acceptance](07-edge-acceptance.md) | Restricted edge configuration and end-to-end proof | Staging MISS/HIT, origin reads, failure recovery and rollback evidence |

## What exists, and what changes

- `frontend/src/routes/{-$locale}/universities/index.tsx` loads translations and validates `view=forum`. `UniversityDirectory.tsx` filters local `universitiesData`. The detail route `$uni.tsx` and `UniversityDetail.tsx` both look up demo records. `FacultyPrograms.tsx` already implements tabs, a mobile selector, URL state, anchors and bookmarks. Keep those interactions; replace their data source.
- The mounted `backend/src/modules/catalog/catalog.routes.ts` has `/search`, `/universities`, `/universities/:slug` and `/programs`. **The code differs from the older blueprint**: autocomplete already resolves locale and checks publication. `searchUniversities` still defaults to 20 and joins Bosnian in both SQL queries. `findUniversityDetail` selects Bosnian, includes faculties but not programs, and lacks publication checks. `searchPrograms` is paginated, Bosnian and not scoped by faculty. Do not stitch these pages together client-side or rewrite unrelated search/comparison endpoints.
- `backend/prisma/schema.prisma` already relates `University → Faculty → Program` and their translation rows. Read `UniversityTranslation.name/about`, `FacultyTranslation.name`, `ProgramTranslation.name` by entity and locale. `teachingLanguage` is a study fact, not a display preference. Shared facts stay on the base models. No catalog migration, hard-coded university list, automatic publication or seed rewrite.
- A main comment is an existing `Question`; `Reply.questionId` identifies its thread, including nested replies. The current forum already splits question and reply GETs, but uses private responses, viewer votes, pagination and mutable counters. It supports question deletion, **not author deletion of a reply**. Keep the existing authenticated write API and guards. Do not cache its viewer-aware reads or create parallel comment tables.

## Request and language rules

1. Resolve the frontend language before loading data. `/en/universities[/slug]` always renders English, even with `kd_locale=bs`. `/universities[/slug]` renders Bosnian for `bs`, missing or invalid cookies. With `kd_locale=en`, redirect the unprefixed visit to its `/en` equivalent **before SSR**, matching the existing `LocaleCookieSync` preference without flashing Bosnian. Use a temporary, private/no-store redirect. Preserve search and browser fragments; fragments never reach the server. No `/bs` and no `/en/api`.
2. Use the final `context.locale` for dictionaries, `<html lang>`, metadata, typed links and the explicit API query. A user switching back to Bosnian must update the cookie before navigation. Neither the account locale nor a cookie can change a canonical API response. Never use `Vary: Cookie` as the public language key.
3. Return all **published, non-deleted** universities, not only the first page. Require that same predicate on every faculty, program and ancestor. Prefer requested translation → Bosnian → university code or child slug; optional `about` falls back to Bosnian then null. Do not drop entities or duplicate them through translation joins. Display user text exactly as submitted in either language.
4. SSR loads the directory or full university tree through the public API. Hydrate the same payload; a tab click only selects an already-loaded array. Keep discussion reads independent after hydration, as in the current forum. Opening a thread or following a reply link must not refetch the catalog. No forum payloads or personalized data in a month-cached HTML document.

## Canonical GETs and cache ownership

One month means **30 days = 2,592,000 seconds**. These are HTTP response policies on successful public JSON, not database cache settings. `L` is exactly `bs` or `en`; `U` is a canonical university slug; `Q` is a canonical question UUID.

| Key | Public GET (same public host for SSR, browser and purge) | `Cache-Control` on 200 |
| --- | --- | --- |
| `D(L)` | `/api/catalog/university-directory?locale=L` (new, unpaginated) | `public, max-age=60, s-maxage=2592000` |
| `T(U,L)` | `/api/catalog/universities/U?locale=L` (extend existing detail) | `public, max-age=60, s-maxage=2592000` |
| `F(U)` | `/api/forum/public/universities/U/questions` (new) | `public, max-age=15, s-maxage=2592000` |
| `R(Q)` | `/api/forum/public/questions/Q/replies` (new) | `public, max-age=15, s-maxage=2592000` |

- Keep the full query in catalog cache keys. Reject noncanonical public variants or return them uncached. No page, language, sort, viewer, timestamp or tracking variants for `F` and `R`. One recent-first feed per university permits **one** purge; reveal 20 at a time locally. Measure the full-feed payload before release. If impractical, stop for an approved alternative, never silently truncate or create unpurgeable page variants.
- `F` contains question content only; `R` contains flat visible replies for a single root. Never put reply counts, last activity, reply-driven ordering, profile labels, scores, ownership or votes in `F`. Otherwise a reply would change two cache entries. A bounded, private batch supplies current metadata separately. Deleted-question notices come from this live state, not a stale feed row. Existing DB triggers own reply counts.
- Use `private, no-store` for SSR HTML/redirects, viewer state, legacy forum reads, writes and errors. Never share `Set-Cookie`, session or authorization data. Public fetches omit credentials. `frontend/src/lib/api.ts` deliberately rejects SSR and forces credentials and `no-store`; do not globally loosen it. Route both server and browser public GETs through the same proxied origin, not an internal Fastify shortcut in production, with a bounded SSR fetch timeout and verified Cloudflare WAF/Bot/Access allowance for VPS-originated SSR requests. Skip `sessionPlugin` and route-level `requireAuth` on the four canonical public GETs (matching `/health`) so stray or inactive-account cookies never hit Redis, emit `Set-Cookie`, or return `401` on public endpoints. Before multi-session staging traffic, check Fastify `trustProxy` behind Caddy so all requests do not share one `127.0.0.1` rate-limit bucket.
- Long-lived caching stays **off outside isolated tests** until the corresponding purge paths and configuration are ready. Cloudflare must explicitly cache these JSON URLs, respect origin TTLs and retain the locale query. A CDN purge does not empty a browser's HTTP cache or TanStack state. Reconcile the writer from the mutation response, then refresh only the affected key without accepting an old browser copy. Other browsers may reuse their local copy for the remaining 15 seconds; do not extend that with another long client TTL.

## Invalidation invariant

| Committed operation | Only public URL purged | Must stay warm |
| --- | --- | --- |
| Create or author-delete a main question; change its text | `F(owning slug)` | All replies, other feeds, catalog |
| Add or delete a direct or nested reply | `R(root question ID)` | Parent feed, sibling threads, catalog |
| Vote, report without visibility change, rejected write, rollback or true no-op | None | All public content |

Derive targets from committed database relationships, never a client-supplied URL. Question deletion clears text and locks the thread but preserves visible replies; deleting the last reply removes its closed notice through live metadata. If a zero-reply question's `R(Q)` was previously warmed as `[]`, author-deleting that question still purges only `F(slug)` (a cached empty `[]` leaks no content and `discussion-state` hides the question). Account deactivation and deletion detach authorship without altering public text, so they require no public purges. Moderation that makes previously readable replies inaccessible is **not** that author-delete operation: evict every newly restricted resource, or block rollout. Publication/withdrawal likewise needs a separate exact-key operational procedure. Never use zone-wide purge as a shortcut.

## Required verification protocol for every phase

1. Read the applicable repository/area instructions and current branch trackers. Confirm the named phase, preceding acceptance evidence and permission for checks. Modify only its listed files; paths marked **new** are proposals. If contracts, paths or operating permissions differ, stop and resolve the discrepancy rather than silently widening scope.
2. Record actual Sarajevo timestamps, actor, action and result in the applicable branch trackers after each action. Keep earlier entries. Use targeted checks first, bounded timeouts and capped output; preserve exit status. No polling loops. Follow the project's search and repeated-failure limits.
3. **Backend:** `backend/ai/AGENTS.md` requires explicit permission even for shell commands. With permission, from `backend/` run `npm test -- <phase-test-file>`, `npm run typecheck`, `npm run build`. Use isolated fixtures only. **Frontend:** from `frontend/` target touched files with Biome first, then `npx @biomejs/biome ci .`, `npm run check`, `npm run build`. Run applicable checks for every code phase alongside its specific scenarios. No production writes for verification.
4. Report **files changed · checks and exit codes · expected vs observed evidence · failures/skips · residual risks**. Missing permission, fixtures, real edge evidence where required, or a failed check means **not verified**. Ask for the missing input; do not mark a phase passed. After passing, request approval for the next numbered phase and stop.

### Reference points

Project: [frontend blueprint](../../../../../../frontend/ai/blueprint.md), [backend blueprint](../../../../blueprint.md), [discussion behavior](../../../../../../frontend/ai/ForumReplies.md), [voting](../../../../../../frontend/ai/ForumVoting.md), [schema](../../../../../prisma/schema.prisma). Cloudflare: [JSON defaults](https://developers.cloudflare.com/cache/concepts/default-cache-behavior/), [Cache Rules](https://developers.cloudflare.com/cache/how-to/cache-rules/settings/), [single-file purge](https://developers.cloudflare.com/cache/how-to/purge-cache/purge-by-single-file/), [purge API](https://developers.cloudflare.com/api/resources/cache/methods/purge/).
