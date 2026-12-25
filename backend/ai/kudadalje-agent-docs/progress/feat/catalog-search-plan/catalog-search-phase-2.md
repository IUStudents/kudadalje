# Phase 2 - Backend Search Route

**Gate: implement this phase only after explicit user approval. Stop after its verification.**

## Goal

Expose the validated, cheap, locale-aware search API from the existing catalog module without changing unrelated catalog behavior.

## Tasks

Keep each numbered task near 50-100 changed lines. Split a task rather than broadening its file scope.

1. In `../../../../../src/modules/catalog/catalog.repository.ts`, add one `searchCatalog` query using a tagged `$queryRaw` `UNION ALL`. Join active-locale translation rows for display, use `EXISTS` over both locale rows for matching, normalize the parameter with `norm_text`, filter published/non-deleted entities, join faculty/university slugs for program results, and apply one final limit.
2. In `../../../../../src/modules/catalog/catalog.mapper.ts`, define the raw row union and map database snake_case fields to the contract's camelCase discriminated items. Map no alternate-language display fields.
3. In `../../../../../src/modules/catalog/catalog.service.ts`, normalize the already-validated query object, resolve locale using explicit query locale then the browser `kd_locale` cookie then `bs`, call the repository, and return the response contract. Keep cookie parsing in the route/service boundary, not in SQL.
4. In `../../../../../src/modules/catalog/catalog.routes.ts`, register `GET /search` before parameterized catalog paths if route ordering requires it. Add Zod query/response schemas and `config.rateLimit` with 60 requests per minute. Return normal Fastify/Zod errors for invalid input and preserve the existing catalog route construction pattern.
5. Add focused backend tests for mapping, locale precedence, published/deleted filtering, bilingual matching, the one-total-limit guarantee, and 429 behavior. Use a real PostgreSQL integration test for the SQL/index behavior if the current test harness supports it; otherwise keep the repository SQL test isolated and document the database prerequisite.

## SQL Acceptance Criteria

- `GET /api/catalog/search?q=soft&locale=en&limit=10` can return a program whose Bosnian translation matched while returning its English name.
- `GET /api/catalog/search?q=rač&locale=bs&limit=10` returns Bosnian labels and never English labels.
- A missing English translation does not cause a Bosnian label to leak into an English response; omit the entity or follow the explicitly tested product decision.
- The response contains no more than the requested limit, and the database query has no count query.
- `EXPLAIN (ANALYZE, BUFFERS)` demonstrates the trigram index is usable for the `name_search` predicates on representative data.

## Required Checks

Run focused backend tests first, then `npm run typecheck` and `npm run build` from `../../../../..`. Record timings, failures, SQL/index observations, and the final endpoint contract in both trackers.

## Stop Condition

Do not add frontend fetching or UI behavior in this phase. Wait for explicit approval before Phase 3.
