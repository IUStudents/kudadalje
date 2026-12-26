# Phase 3 · Share authenticated status and optimistic writes in the browser

[Main contract](bookmarks-api-plan.md#one-contract-for-all-phases) · [Previous](02-owner-api.md) · [Checks](bookmarks-api-plan.md#verification-and-approval-gate) · [Next](04-catalog-controls.md)

**Start after Phase 2 passes and Phase 3 is approved.** Build and test the bookmark data layer only. Do not wire any page yet.

## Exact file scope

| File | Action |
| --- | --- |
| `frontend/src/lib/bookmarkTarget.ts` | Create: strict status/target/result types, runtime checks, exact lookup and dashboard conversion. |
| `frontend/src/lib/bookmarks.ts` | Create: three typed HTTP functions and per-owner pending-write coordination. |
| `frontend/src/lib/useBookmarks.ts` | Create: `useBookmarks` visit hook, shared status read and optimistic state for detail controls. |
| `frontend/tests/bookmarks.test.mjs` | Create: focused Node tests for lookup, transport, visit state, request counts and races. |

Read only: `backend/src/contracts/users.ts`, `frontend/src/lib/api.ts` (`requestJson`, `DashboardBookmark`), `frontend/src/lib/auth.tsx` (`useAuth`), `frontend/tests/demoAccounts.test.mjs` (test setup pattern only), `frontend/package.json`. Do not import demo fixtures, change auth, add dependencies or change global query defaults.

## Work order

- [x] **3.1 Separate path from identity.** A `BookmarkLocator` describes either a university slug or a complete university/faculty/program slug path. It is a lookup hint only. Decode the GET payload before enabling controls. Require the requested university slug, correctly typed UUIDs and booleans, and unique child tuples and program IDs. Never coerce bad data to `false`. Index programs by an unambiguous tuple, not a concatenated name or bare program slug.
- [x] **3.2 Resolve.** Return `{ type, id, saved }` only for the matching response entry. An unmatched path is `unavailable`, not an unsaved target. For dashboard rows accept only `university` and `program` with a valid entity UUID; legacy faculty returns no action. Derive one stable key from `[type, id]` for status updates. No local catalog imports, name matching, aliases or local bookmark storage.
- [x] **3.3 Transport.** Export `getMyBookmarkKeys(universitySlug, signal)`, `saveMyBookmark(target)` and `removeMyBookmark(target)` using the existing authenticated `requestJson` path convention. Assert final URLs against the main contract, with the API prefix exactly once. Encode GET and DELETE with `URLSearchParams`; serialize only `type` and `id` for POST. Send no DELETE body. Require echoed type, UUID and correct literal `saved`. Propagate transport, validation and auth failures; never retry a write.
- [x] **3.4 Visit lifecycle.** In `useBookmarks` require verified `useAuth()` identity. Distinguish checking, guest, loading, failed, unavailable, ready and pending. Scope state to the existing query client, owner ID and one mounted detail visit. Use the university slug for a university visit and the full path for a program visit. Deduplicate overlapping reads; disable retries and automatic focus/reconnect/interval refresh for this query only. Keep the same visit across child mounts, faculty selection, hash and unrelated search changes. Retire it on genuine exit/target change. New visits read once even if a previous result was fresh.
- [x] **3.5 Shared mutations.** Expose a desired-state action, not a blind toggle. Snapshot the target's previous value, lock it synchronously, notify all its observers immediately, then send exactly one write. On success clear pending without invalidation. On failure restore only that value and expose an error reason for localized feedback. A timeout is uncertain: no hidden retry, compensating request or inferred success. Reuse the same write coordinator for dashboard and login actions.
- [x] **3.6 Races.** Key in-flight writes by client, owner and target; keep university scope for visit coordination. Before the next relevant detail read wait for outstanding writes for that owner/scope; before dashboard entry wait for that owner's writes. Cancel obsolete reads, reject late updates by visit/owner token and hide previous private data immediately on account change. On 401 use the existing session-expiry behavior. No persistent or cross-account snapshot.

## Evidence and stop

- [x] With controlled requests, test two faculties sharing a program slug, wrong university, missing program, malformed/duplicate entries, legacy faculty, mismatched write response and an eligible unsaved program. Verify exact URL, method, query, body and absence of owner/locale fields.
- [ ] Assert no requests before verified sign-in, one read for many consumers, one write on double activation, no refetch after success/failure and one new read on real return. Exercise separate targets with one rejection, timeout, 401, account switch, stale GET and navigation during a write. Check both immediate and settled values.
- [x] Run the frontend gate. Record test counts and request traces. Mounted controls are verified in Phase 4, not a prerequisite to this phase. Stop for Phase 4 approval.
