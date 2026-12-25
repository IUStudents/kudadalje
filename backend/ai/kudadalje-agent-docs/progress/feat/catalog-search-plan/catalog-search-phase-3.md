# Phase 3 - Frontend Request State

**Gate: implement this phase only after explicit user approval. Stop after its verification.**

## Goal

Create one reusable browser search hook and API function that debounces at 300 ms, preserves visible results while loading, ignores stale responses, and sends the route locale explicitly.

## Tasks

Keep each numbered task near 50-100 changed lines. Split a task rather than broadening its file scope.

1. In `../../../../../../frontend/src/lib/api.ts`, add the typed search response/item types and `searchCatalog(query, locale, limit, signal)` using `requestJson`. Build the query string with `URLSearchParams`; pass the supplied `AbortSignal`; do not add a second fetch implementation.
2. Add `../../../../../../frontend/src/components/search/useCatalogSearch.ts`. Keep input text separate from committed result state. After a 300 ms pause, trim/collapse whitespace, skip requests below 3 characters, and abort the previous controller before starting a new request. On a new valid query, keep the previous items and set `isLoading` rather than clearing them.
3. Give every request a monotonically increasing request ID. Apply results, errors, and loading completion only when the ID and locale still match the current request. Treat `AbortError` as silent. This guard is required even though aborting usually prevents the browser promise from resolving, because a slow response must never overwrite newer results.
4. Expose `submitNow()` from the hook. It must cancel the pending debounce timer, abort the previous request, and issue the current valid query immediately for Enter/form submit. Expose clear/reset behavior that aborts work and clears stale results only when the input becomes shorter than 3 characters or is explicitly cleared.
5. Keep the hook independent of rendering and use it from both `HeaderSearch` and `Hero` through `SearchPill`; do not create separate header and hero implementations.

## Required Checks

- Unit-test the 300 ms timer, minimum length, immediate Enter submit, abort cleanup, stale request guard, locale change, and previous-result retention.
- Run Biome, `npm run check`, and `npm run build` from `../../../../../../frontend` after the focused tests.
- Verify that changing from `/` to `/en` causes subsequent requests to send `bs` then `en`, respectively, regardless of the cookie's previous value.

## Stop Condition

Do not add suggestion markup or navigation in this phase. Wait for explicit approval before Phase 4.
