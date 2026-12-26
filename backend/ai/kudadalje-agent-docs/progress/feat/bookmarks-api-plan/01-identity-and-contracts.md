# Phase 1 · Define the bookmark-only HTTP contracts

[Main contract](bookmarks-api-plan.md#one-contract-for-all-phases) · [Checks](bookmarks-api-plan.md#verification-and-approval-gate) · [Next](02-owner-api.md)

**Start with explicit Phase 1 approval.** This is a schema and unit-test task. No database, import comparison, live catalog examples, frontend work or handler implementation is needed. Synthetic values test validation only; they never become application data.

## Exact file scope

| File | Action |
| --- | --- |
| `backend/src/contracts/common.ts` | Read only: reuse `uuidSchema`, `slugSchema` and existing error conventions. |
| `backend/src/contracts/users.ts` | Edit beside `dashboardBookmarkSchema`; export the new schemas and inferred types below. Leave all dashboard types, locale defaults and pagination intact. |
| `backend/test/unit/bookmarks.contracts.test.ts` | Create: focused Vitest parsing tests, no application startup or database connection. |

## Work order

- [x] **1.1 Status query.** Define `bookmarkKeysQuerySchema` as a strict object with exactly `universitySlug: slugSchema`. No owner, page, locale or child filters. Export `BookmarkKeysQuery`.
- [x] **1.2 Status response.** Define `bookmarkKeysResponseSchema` with `universitySlug`, required `university: { id: uuid, saved: boolean }` and required `programs: Array<{ facultySlug: slug, programSlug: slug, id: uuid, saved: boolean }>`. Use strict objects throughout and export `BookmarkKeysResponse`. Empty programs is valid. Do not convert missing values to `false`.
- [x] **1.3 Write target.** Define strict `bookmarkTargetSchema` and `BookmarkTarget` for `{ type: "university" | "program", id: uuid }`. Use this exact schema for POST body and DELETE query. Do not narrow the existing dashboard enum, which still includes faculty. No slug-based writes.
- [x] **1.4 Write results.** Extend the strict target into `bookmarkSavedResponseSchema` and `bookmarkRemovedResponseSchema` with literal `saved: true` and `saved: false` respectively. Export inferred result types. Preserve `type` and `id` verbatim; no owner data or dashboard refresh payload.
- [x] **1.5 Positive cases.** Parse a university with no programs and one with saved and unsaved programs. Include the same child slug under two distinct faculty slugs with distinct UUIDs. Parse both target kinds for each write and both results. Check an existing paginated dashboard response including a faculty row still parses and the query still defaults to `bs`.
- [x] **1.6 Negative cases.** Assert rejection of missing/empty/slash-containing slug, missing or malformed UUID, local composite key as ID, `faculty`, `offering`, extra `userId`, extra `saved` on input, extra nested properties, string booleans, missing program ancestry and inverted result literals. Test via parsing, not TypeScript casts. Leave database visibility and uniqueness assertions to Phase 2.

## Evidence and stop

- [x] From `backend/`, with permission run `npm test -- test/unit/bookmarks.contracts.test.ts`, then the backend checks in the main gate. Record discovered case counts and results.
- [x] Confirm the only implementation edits are the two files listed for edit/create. No local-key mapping table or database proof is a pass criterion. Stop for Phase 2 approval.
