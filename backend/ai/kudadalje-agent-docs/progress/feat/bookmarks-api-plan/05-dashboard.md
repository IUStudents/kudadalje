# Phase 5 · Remove and restore real dashboard bookmarks

[Main contract](bookmarks-api-plan.md#one-contract-for-all-phases) · [Previous](04-catalog-controls.md) · [Checks](bookmarks-api-plan.md#verification-and-approval-gate) · [Next](06-acceptance.md)

**Start after Phase 4 passes and Phase 5 is approved.** Keep the existing owner Bookmarks tab. The paginated GET already lists real rows; never substitute status results, demo cards or a second listing endpoint. Use only the new DELETE and POST for removal and Undo.

## Exact file scope

| File | Action |
| --- | --- |
| `frontend/src/lib/api.ts` | Edit only bookmark-specific `dashboardTabOptions` behavior. Preserve `getMyBookmarks`, pagination contract, locale and unrelated tabs. |
| `frontend/src/components/profile/DashboardPage.tsx` | Edit bookmark tab entry/exit, query ownership and prefetch guards. |
| `frontend/src/components/profile/DashboardContent.tsx` | Edit the bookmark branch and `BookmarkCard` only. Connect the API rows, removal controls, empty state and pagination. |
| `frontend/src/components/profile/ProfileBookmarks.tsx` | Finish wiring the controlled presentation from Phase 4, including live feedback, focus and Undo. |
| `frontend/src/lib/useDashboardBookmarks.ts` | Create: visit-local page merge, removal records, counts and Undo actions using the Phase 3 write coordinator. |
| `frontend/content/locale/bs/profile.json` and `frontend/content/locale/en/profile.json` | Edit paired bookmark messages only where existing removal, Undo, pending or error labels are insufficient. |
| `frontend/tests/bookmarks.test.mjs` | Extend for owner row conversion, pagination shifts, rollback, Undo and request counts. |

Read only: `frontend/src/lib/bookmarkTarget.ts`, `frontend/src/lib/bookmarks.ts`, `frontend/src/lib/auth.tsx`, `frontend/src/components/ui/BookmarkButton.tsx`, `frontend/src/components/profile/EmptyState.tsx`, `backend/src/modules/users/users.mapper.ts`. No route, public profile, export or backend changes.

## Work order

- [x] **5.1 Active tab only.** Guard both delayed hover and immediate focus prefetch paths for `bookmarks`. Wait for a verified owner and any of that owner's pending writes. On actual tab entry load page one once with owner/locale/visit isolation. Disable automatic bookmark refresh; retire old pages and ignore late results on exit/account change. Leave Posts, Replies and Results unchanged.
- [x] **5.2 Render existing cards.** Pass the live bookmark branch through `ProfileBookmarks` without duplicating `BookmarkCard`. Preserve server labels, localized links, timestamps and order. Use `[type, id]` as row identity; slugs are for links only. Show a controlled filled button beside, not inside, the link for valid university/program rows. A listed row proves membership; no status request. Preserve legacy faculty cards as read-only, including in counts. Never resolve an API-only card through local data.
- [x] **5.3 Remove.** Capture row, original position, focus and prior count contribution. Lock the target, hide it immediately, decrement the displayed total once and send one DELETE with that row's type and UUID. Keep per-target removal records separate from the raw pages. Ignore duplicate clicks and prevent late page data from resurrecting hidden rows. On rejection restore only that row, its count and focus; announce failure. Do not refetch.
- [x] **5.4 Undo.** Announce removal and offer Undo even when the list looks empty. Guard it until DELETE succeeds. Restore the exact row and count locally, send one POST with the original target, then focus the restored control on success. On failure hide the row again, restore the removed count and announce the error. Never show false success for an unavailable target. Keep overlapping removals independent; discard notices and snapshots on visit exit.
- [x] **5.5 Explicit paging.** Never auto-fill a gap. If visible rows are exhausted but the adjusted total is positive, show Load more, not the final empty state. After a successful change mark affected pages dirty. On the next explicit Load more, wait for pending writes, refresh the affected range starting at the earliest shifted page (page one after Undo can reorder rows), then fetch the next page if needed. Merge by type/UUID, retain visible rows and avoid double-adjusting fresh server totals. New visits use server order and timestamps.

## Evidence and stop

- [ ] Test two or more pages, both actionable types, a read-only faculty and an API-only row absent from local data. Example: pages `[A,B] [C,D] [E]`; remove `A` after loading only the first page. Explicit paging must still show `C` exactly once. Check first/middle/last removals, last visible vs last overall, Undo after empty and changed server order.
- [ ] Simulate overlapping removals with one failure, rejected Undo, expired session and owner switch. Verify counts, focus, announcements and keyboard access in BS/EN at 360 px and desktop.
- [ ] Record zero hover/focus and per-card GETs, one entry list GET, one DELETE per removal, one POST per Undo and zero mutation-triggered reads. Return to the tab and the matching detail to verify persistence. Run the frontend gate. Stop for Phase 6 approval.
