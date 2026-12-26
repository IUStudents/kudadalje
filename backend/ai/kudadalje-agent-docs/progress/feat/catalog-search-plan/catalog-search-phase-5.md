# Phase 5 - Integrated Verification and Performance

**Gate: implement this phase only after explicit user approval. Stop after its verification.**

## Goal

Verify the complete browser-to-PostgreSQL path, document residual risks, and prove that stale browser work cannot corrupt visible results.

## Tasks

Keep each numbered task near 50-100 changed lines. Split a task rather than broadening its file scope.

1. Run the backend focused search tests, typecheck, and build; run the frontend focused search tests, Biome, typecheck/check, and build. Keep outputs capped and record exact pass/fail results in both trackers.
2. With representative seeded rows containing `č`, `ć`, `š`, `đ`, and `ž`, exercise both route locales and both input languages. Confirm response labels use only the requested locale and navigation slugs are complete.
3. Capture `EXPLAIN (ANALYZE, BUFFERS)` for short valid searches, prefix-like searches, accent-typed searches, and no-result searches. Confirm the query uses the trigram indexes or document a concrete index/query correction before calling the phase complete.
4. Verify rate limiting with concurrent requests from one client and confirm the endpoint returns 429 without changing result correctness. Verify a limit of 10 and 20 succeeds and 9/21 fails.
5. In a browser test, type quickly through multiple queries, throttle the network, submit with Enter, switch locale, clear, and reopen the header search. Confirm previous results remain while a newer request loads and a slow stale response cannot overwrite them.
6. Review the final diff for scope. Remove no user changes, do not commit or push, and update the source plan only with verified facts or follow-up risks.

## Completion Criteria

- Backend and frontend checks pass.
- API validation, rate limiting, locale precedence, bilingual matching, normalization, and result mapping are covered by tests.
- Browser behavior meets the 300 ms debounce, minimum 3-character, immediate Enter, stale-response, and previous-results requirements.
- PostgreSQL query plans show the intended indexed search path on representative data.
- Any missing production prerequisite, such as PostgreSQL extension permission or locale-specific collation availability, is documented explicitly.
