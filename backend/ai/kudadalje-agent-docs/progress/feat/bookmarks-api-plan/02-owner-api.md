# Phase 2 · Implement authenticated bookmark status, save and remove

[Main contract](bookmarks-api-plan.md#one-contract-for-all-phases) · [Previous](01-identity-and-contracts.md) · [Checks](bookmarks-api-plan.md#verification-and-approval-gate) · [Next](03-browser-state.md)

**Start after Phase 1 passes and Phase 2 is approved.** Get separate backend command/check and isolated database permission. Use disposable test fixtures only; do not import production data or change migrations.

## Exact file scope

| File | Action |
| --- | --- |
| `backend/src/modules/users/users.repository.ts` | Edit `UsersRepository` beside `findMyBookmarks`: add scoped status, save and removal methods. Do not replace `findMyBookmarks` or export queries. |
| `backend/src/modules/users/users.service.ts` | Edit `UsersService` beside `getMyBookmarks`: expose `getMyBookmarkKeys`, `saveMyBookmark`, `removeMyBookmark`. Translate unavailable results into `NotFoundError`. |
| `backend/src/modules/users/users.routes.ts` | Edit beside the existing paginated GET; register exactly three new method/path pairs with Phase 1 schemas. |
| `backend/test/integration/bookmarks.test.ts` | Create: authenticated Fastify injection tests and direct isolated Prisma assertions. |

Read only: `backend/src/contracts/users.ts`, `backend/src/lib/errors.ts`, `backend/src/app.ts`, `backend/prisma/schema.prisma`, `backend/src/modules/users/users.mapper.ts`, `backend/test/unit/bookmarks.contracts.test.ts`. No new router, auth mechanism or global cache configuration.

## Work order

- [x] **2.1 Build status from eligible targets, not bookmark rows alone.** Find the published, non-deleted university by exact slug; return 404 if absent. Select its UUID and whether its university bookmark relation contains `userId`. Select all eligible programs under eligible faculties of that university, projecting only IDs, both child slugs and relation existence filtered by the same owner. Use a bounded number of set queries, no loop queries, per-button calls, offering joins, translations or dashboard limit. Emit each path once. Return `saved: false` for an eligible target with no matching row, not for a missing target.
- [x] **2.2 Save.** In a transaction resolve `id` in the table selected by `type`. Check eligibility of the entity and, for a program, its faculty and university. Missing, wrong-kind or unavailable targets yield 404 without inserting. Insert only the pair below using conflict-safe set semantics (e.g. `createMany` with `skipDuplicates`); repeat saves must not update `createdAt`. Keep validation and persistence consistent under concurrent changes.

| Type | Prisma model / table | Exact row predicate and insert data |
| --- | --- | --- |
| `university` | `UniversityBookmark` / `university_bookmarks` | `{ userId: principal.userId, universityId: target.id }` |
| `program` | `ProgramBookmark` / `program_bookmarks` | `{ userId: principal.userId, programId: target.id }` |

- [x] **2.3 Remove.** Branch by validated type and use `deleteMany` on that bookmark model with **both** columns above. Zero matches is success. Do not require current publication to remove an existing row. Never delete a catalog entity, the university's program saves, a faculty relation or another user's row.
- [x] **2.4 Expose services.** Accept only the trusted owner ID plus parsed query/target. Project the GET shape exactly. Return the target plus the operation's literal `saved` only after the write succeeds. Propagate unexpected errors through existing error handling, never masquerade as an empty set or success.
- [x] **2.5 Wire routes.** Under the existing `/api/users` registration use `app.requireAuth`, `getPrincipal(req).userId` and `createUsersService(req)` as for the existing owner route. Bind GET `/me/bookmarks/keys` query/response, POST `/me/bookmarks` body/saved response and DELETE `/me/bookmarks` query/removed response. Use typed Zod validation, no DELETE body or owner override. Set private, no-store behavior for the new responses. Keep GET `/me/bookmarks` untouched.

## Evidence and stop

- [x] Seed only test-owned fixtures: A and B, two universities, repeated child slugs, siblings, a hidden parent, deleted child, legacy faculty save and enough saves to exceed one dashboard page. For each new method check guest 401, invalid/owner-injected input 400 and no unintended changes. Check 404 for unavailable GET scope and unavailable POST, including wrong kind.
- [x] For both kinds compare GET as A and B before/after saves. Verify repeated and concurrent POSTs yield one row with original timestamp. Remove twice, including after unpublishing; verify sibling, parent/child, B and legacy faculty rows survive. Prove an absent path differs from an eligible unsaved one. Compare query counts on small vs larger fixtures, not a guessed numeric limit.
- [x] Verify independent dashboard GET reads in `bs` and `en` reflect real rows, totals, links and pagination. Keep these test reads separate from browser write traffic.
- [x] From `backend/` run `npm test -- test/integration/bookmarks.test.ts`, then `npm test -- test/unit/bookmarks.contracts.test.ts` and the backend gate. Record isolated environment, statuses, row deltas and checks without secrets. Stop for Phase 3 approval.
