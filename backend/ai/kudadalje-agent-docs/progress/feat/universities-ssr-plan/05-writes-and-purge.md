# 05 · Reply deletion and exact post-commit purges

[Source plan, approval and checks](universities-ssr-plan.md) · **Start:** Phase 4 passed, Phase 5 explicitly approved. Obtain separate permission for backend checks, any migration generation/application and any real network access. **End:** all writers schedule exactly the right URL; reliable delivery is proven with a fake provider. No live Cloudflare calls in this phase.

## 1. Integrate existing writes and add the missing one

All paths below are relative to `/api/forum`. Read the slug/question relationship from the transaction, not the request body. A nested reply's parent **reply** ID is never the cache key.

| Successful write | Resolve and enqueue |
| --- | --- |
| `POST /universities/:slug/questions` | Canonical university slug → `F(slug)` |
| `DELETE /questions/:id`, changed `PATCH /questions/:id` | Question → university slug → `F(slug)` |
| `POST /questions/:id/replies`, including nested replies | Root question ID → `R(id)` |
| **New** `DELETE /replies/:id` | Stored reply → root question ID → `R(questionId)` |

- [x] **`backend/src/contracts/forum.ts`, `backend/src/modules/forum/forum.routes.ts`** — validate reply UUID and add authenticated `DELETE /replies/:id`. Return `200 {id,questionId}` for reconciliation; no deleted body, no shared cache. Preserve existing question deletion response, editing revision checks, write guards and rate limits. Do not require client calls to a purge endpoint.
- [x] **`backend/src/modules/forum/forum.service.ts`, `backend/src/modules/forum/forum.repository.ts`** — reuse owner/role checks, publication predicates, consistent lock order and transactions. Re-read the reply after locking its root; enforce author ownership and allow reply authors to delete their own replies even when the question is closed/locked (both author-deleted and moderator-locked). Do not use a reply-creation-only lock predicate for this case. Fail closed for unavailable, unauthorized or already removed targets. Keep moderator actions distinct.
- [x] **Deletion policy & required migration:** `Reply` has no `deletedAt`, its `status` values are moderation states only, and its parent FK cascades on physical deletion. Avoid hard deletion that removes someone else's descendants. Add an explicitly reviewed migration adding nullable `Reply.deletedAt` and updating `replies_body_check` (mirroring `20261225132000_forum_questions`) so author deletion atomically sets `deletedAt = now`, `authorId = null`, `body = ''`, `status = 'hidden'` (letting the existing DB trigger decrement `questions.reply_count`), clears `Question.acceptedReplyId` if it referenced this reply, and preserves children. Filter `deletedAt: null` in read/vote/moderation paths and guard `moderateReply` with `deletedAt: null` on `unhide`/`approve` so moderation cannot restore an author-erased reply. Never invent an unsupported status or update `replyCount` manually.
- [x] Keep `manageQuestion` author deletion's existing clear/lock semantics. A deleted question with replies remains a closed notice; the last reply deletion removes that notice via state. No public reply representation contains the question text, title or lock state. Do not purge replies on ordinary main-comment deletion.

## 2. Guarantee delivery, not just an attempted request

- [x] **`backend/src/config/env.ts`, `backend/src/lib/cloudflare-purge.ts` (new), `docker-compose.yml`** — validate trusted `PUBLIC_API_ORIGIN`, `CLOUDFLARE_ZONE_ID` and server-only `CLOUDFLARE_CACHE_PURGE_TOKEN` when caching is enabled, and wire the non-secret/secret env references into `docker-compose.yml` for `backend` (defaulting cache gates to `false`). Use a zone-scoped Cache Purge token; never expose it to browser bundles, responses, trackers or logs. Build absolute HTTPS URLs only from configured origin plus the source plan's fixed path builders and validated canonical identifiers. No arbitrary host/header, query suffix, `purge_everything`, wildcard, prefix or tag purge.
- [x] Send `POST https://api.cloudflare.com/client/v4/zones/{zone_id}/purge_cache` with bearer authorization and JSON `{"files":["<one exact public URL>"]}`. Confirm HTTP success **and** a successful API envelope. Bound request time. Log only sanitized target kind, correlation ID, attempt and result. Expose no token on upstream errors.
- [x] **`backend/prisma/schema.prisma`, `backend/prisma/migrations/<timestamp>_forum_cache_purge_outbox/migration.sql` (new, reviewed), `backend/src/modules/forum/forum.purge-outbox.ts` (new)** — use a durable transactional outbox unless an existing equivalent is verified. Store a unique event ID, key kind, slug or root ID, creation/due time, attempts and lease/result state, not content or credentials. Index due work. Write the event in the **same transaction** as each actual change. Rollback = no event. Claim due rows with PostgreSQL `FOR UPDATE SKIP LOCKED` and a bounded lease expiration so immediate delivery and background workers never double-purge the same row. Do not collapse a later write into an already in-flight purge. Confirm migration conventions before applying; never reset the database.
- [x] **`backend/src/modules/forum/forum.service.ts`, `backend/src/app.ts`** — after commit, attempt bounded immediate delivery, never inside the DB transaction. Persist failures for a lifecycle-managed retry worker with bounded exponential backoff, rate-limit guidance, safe leasing, restart recovery and alerting on backlog/permanent errors. Because `buildApp()` is called directly in Vitest injection tests without `listen()`, keep the worker disabled unless enabled/injected, `.unref()` its timers, and stop/abort it cleanly in an `onClose` hook. A delivered event can be retried idempotently; never replay the user's write. A purge failure must not return a false write failure or guarantee freshness; return committed data and signal pending refresh, e.g. `X-Cache-Refresh: pending`. Document operational escalation for stale deleted content. Disable outbound delivery in ordinary tests/development.
- [x] **Other writers:** wrap `moderate()` (`moderateQuestion`/`moderateReply` + `recordModerationAction` + outbox insert) into a single locked transaction that returns the owning university slug / root question ID and enqueues purges **only** when visibility actually changes (`hide`/`unhide`/`approve`/`reject`/`delete`)—never on metadata-only `lock`/`unlock`/`pin`/`unpin`. If a moderator hides a question and its replies become inaccessible, evict **both** restricted resources (`F(slug)` and `R(questionId)`), unlike ordinary author deletion. Ensure withdrawal/depublication has a documented purge path before enablement. Votes, unchanged revisions, profile changes, account deactivation/deletion (`users.repository.ts` detaches authorship without altering public text), and non-visibility reports do not change public text and need zero purges.

## Verify

- [x] **`backend/test/integration/forum.purge.test.ts`, `backend/test/integration/forum.reply-delete.test.ts` (new; under `test/integration` to match Vitest discovery)** — inject a recording fake provider; assert exact method, target, one-element `files` array, call count and committed row visibility for each matrix entry. Use two universities, two questions and nested replies. Assert no parent-feed purge on reply writes, no sibling/child purge on main writes, no duplicate post from retries and no events for rejection, stale revision, no-op, `lock`/`unlock`/`pin`/`unpin`, or rollback.
- [x] Verify guest, non-owner, wrong root, hidden/deleted, owner, accepted reply, child survival, double-delete and concurrent write cases. Confirm trigger counts and no residual text in public or dashboard reads. Check simultaneous deletion and posting cannot orphan a reply. Verify locked tombstone behavior through last-reply deletion.
- [x] Simulate timeout, 429, 5xx, HTTP 200 with `success:false`, missing credentials, restart and overlapping writes. Prove durable redelivery to the same URL after recovery and alerting on persistent failure. Test cold/off configuration with no external requests. Validate approved migrations against a disposable DB and run source-plan backend checks for both test files individually. Record provider calls without secrets.

**Required evidence:** a write-to-purge event table, including the failed-delivery and recovery records.

**STOP:** Report Phase 5 only. Wait for explicit approval of [Phase 6](06-discussion-ui.md).

## Phase 5 implementation evidence · 26 December 2026

Owner approved Phase 5 and shell verification. Changed/added files: `backend/prisma/schema.prisma`, `backend/prisma/migrations/20261226140000_forum_reply_delete/migration.sql` (new), `backend/prisma/migrations/20261226140100_forum_cache_purge_outbox/migration.sql` (new), `backend/src/config/env.ts`, `backend/src/lib/cloudflare-purge.ts` (new), `backend/src/modules/forum/forum.purge-outbox.ts` (new), `backend/src/contracts/forum.ts`, `backend/src/modules/forum/forum.repository.ts`, `backend/src/modules/forum/forum.service.ts`, `backend/src/modules/forum/forum.routes.ts`, `backend/src/app.ts`, `backend/src/types/fastify.d.ts`, `docker-compose.yml`, `backend/test/integration/forum.reply-delete.test.ts` (new), and `backend/test/integration/forum.purge.test.ts` (new). No live Cloudflare calls, no frontend changes, and cache gates remain default-off (`false`).

### Checks (ephemeral PostgreSQL 18 `forum_phase5_test`, 12 migrations applied, container disposed via `trap`)

- `npx @biomejs/biome check` (11 touched TS files): **passed**, 0 errors/warnings, exit 0.
- `npm run typecheck` and `npm run build`: **passed**, exit 0.
- `npx prisma migrate deploy` (12 migrations including `20261226140000_forum_reply_delete` and `20261226140100_forum_cache_purge_outbox`): **passed**, exit 0.
- `npm test -- test/integration/forum.reply-delete.test.ts`: **4/4 passed**, exit 0.
- `npm test -- test/integration/forum.purge.test.ts`: **3/3 passed**, exit 0.
- `npm test -- test/integration/forum.public-reads.test.ts`: **4/4 passed**, exit 0.
- `npm test -- test/integration/forum.test.ts`: **6/6 passed**, exit 0.
- `npm test -- test/integration/catalog.universities.test.ts`: **4/4 passed**, exit 0.
- `npm test -- test/unit`: **19/19 files, 176/176 tests passed**, exit 0.

### Write-to-purge event table (recorded fake provider, secrets redacted)

| Operation | Expected & observed provider calls (`POST /zones/<zone_id>/purge_cache`) | Outbox & response behavior |
| --- | --- | --- |
| `POST /universities/:slugA/questions` | 1 call: `{"files":["https://staging.kudadalje.info/api/forum/public/universities/<slugA>/questions"]}` | `201`, no `X-Cache-Refresh`, `succeeded` |
| `PATCH /questions/:qA1` (changed) | 1 call: `{"files":[".../universities/<slugA>/questions"]}` | `200`, `succeeded` |
| `PATCH /questions/:qA1` (no-op / `409` stale / `403` non-owner) | 0 calls | 0 outbox rows inserted |
| `POST /questions/:qA1/replies` (direct & nested `parentId=r1`) | 1 call each: `{"files":[".../questions/<qA1>/replies"]}` (never `parentId`, never `F`) | `201`, `succeeded` |
| `DELETE /replies/:rChild` (nested reply) | 1 call: `{"files":[".../questions/<qA1>/replies"]}` (root ID only) | `200 {id, questionId}`, `private, no-store`, `succeeded` |
| `DELETE /questions/:qA2` (author delete) | 1 call: `{"files":[".../universities/<slugA>/questions"]}` (never `R(qA2)`) | `200`, `succeeded` |
| Votes (`POST`/`DELETE`) & reports (`POST`) | 0 calls | 0 outbox rows inserted |
| Moderation `lock` / `unlock` / `pin` / `unpin` | 0 calls | `204`, 0 outbox rows inserted |
| Moderation question `hide` / `unhide` (visibility flip) | 2 calls: `F(slugA)` + `R(qA1)` (repeated `hide` → 0 calls) | `204`, both `succeeded` |
| Moderation reply `hide` / `unhide` (visibility flip) | 1 call: `R(qA1)` only (repeated `hide` → 0 calls; author-erased reply `unhide`/`approve` → `404`) | `204`, `succeeded` |
| Transaction rollback | 0 calls | 0 outbox rows persisted |
| Timeout / `429` (`Retry-After`) / `503` / `200 {success:false}` | Attempt 1 fails (`timeout` / `http_429` / `http_5xx` / `cf_api_error`); Attempt 2 after recovery delivers exact same URL | Write returns `201` + `X-Cache-Refresh: pending`; row recovers `pending → succeeded` without replaying user write |
| Persistent `502` (3 attempts) & backlog threshold (2) | 3 attempts fail → `status='failed'` | Emits sanitized `permanent_failure` and `backlog` alerts (zero token leakage) |
| Missing credentials (runtime & `loadEnv` prod) | 0 HTTP calls (`missing_credentials`); `loadEnv` rejects missing/HTTP/placeholder config in prod | `pendingRefresh=true`, `permanent_failure` alert |
| Restart recovery (expired `processing` lease + `pending`) | Fresh coordinator reclaims both via `FOR UPDATE SKIP LOCKED` and delivers exact URLs | Both transition to `succeeded` |
| Overlapping writes to `F(slugA)` | Write 2 inserts separate outbox row while Write 1 is in-flight; 2 distinct purges delivered | No collapsing into in-flight purge |
| Cold/off (`PUBLIC_FORUM_CACHE_ENABLED=false`) | 0 HTTP calls | `201`, no `X-Cache-Refresh`, 0 outbox rows |

### Operational escalation & residual risks

- **Stale deleted content / permanent purge failure escalation:** When `alert: "permanent_purge_failure"` or `alert: "purge_backlog"` fires, inspect `forum_cache_purge_outbox WHERE status IN ('failed', 'pending')` by `target_kind` and `target_key`, verify Cloudflare token/zone health, issue single-file purge via Cloudflare API for affected canonical URL(s) (using `buildForumPurgeUrl` / `buildCatalog*PublicPath`), and reset/mark rows resolved. Never use `purge_everything`.
- **University withdrawal / depublication:** No automated admin withdrawal route exists yet; before enabling `PUBLIC_CATALOG_CACHE_ENABLED=true` or `PUBLIC_FORUM_CACHE_ENABLED=true`, run an exact-key purge for `D(bs)`, `D(en)`, `T(slug, bs)`, `T(slug, en)`, and `F(slug)` alongside any operational depublication.
- **Residual risks:** Live Cloudflare zone rules, real token delivery, and frontend UI refresh handling remain deferred to Phases 6–7; both cache gates remain default-off (`false`).

**Phase result: Phase 5 checks passed in the isolated fixture environment.** Stop and wait for explicit approval of [Phase 6](06-discussion-ui.md).
