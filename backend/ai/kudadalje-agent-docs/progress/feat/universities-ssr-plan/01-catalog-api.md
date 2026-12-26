# 01 · Localized public catalog API

[Source plan, approval and checks](universities-ssr-plan.md) · **Start:** explicit Phase 1 approval. Confirm a disposable test database and separate authorization for backend commands. **End:** API contracts work without a frontend dependency. No forum or UI changes.

## Tasks in dependency order

- [x] **`backend/src/contracts/catalog.ts`** — reuse `localeSchema` from `backend/src/contracts/common.ts`. Define required `locale` for the new directory; add optional `locale` to the existing detail query for backward compatibility. Invalid values fail validation. Define the directory as `{locale, items: UniversitySummary[]}`. Extend detail, not the shared base faculty type, so existing fields remain valid. Update response schemas as well as inferred types; Fastify must serialize the additional fields.
- [x] **`backend/src/modules/catalog/catalog.repository.ts`** — add `listPublicDirectory(locale)` with an explicit public projection, no page limit. Extend `findUniversityDetail(slug, locale)` with nested, filtered selects. Fetch only requested and fallback translation rows, preferring by locale in the mapper, never `take: 1` in unspecified order. Avoid Cartesian joins or per-faculty lookups. A bounded number of batched Prisma queries is acceptable; one HTTP response is required. Do not change the older paginated contract, `/search`, `/programs` or comparison.
- [x] **`backend/src/modules/catalog/catalog.mapper.ts`** — map the selected fields below. Infer relation shapes from the Prisma selection instead of casting partial rows to full `University`/`Faculty`. Reuse summary mapping where compatible. Apply source-plan fallback per field. Sort directory by resolved display name with stable slug tie-breaker, and faculties/programs by slug then ID for stable first-tab selection across languages.
- [x] **`backend/src/modules/catalog/catalog.service.ts`** — expose the complete directory and pass locale to detail. Resolve omitted legacy detail locale via validated `kd_locale` then `bs`; only explicit canonical locale URLs are shared. Throw existing `NotFoundError` for unknown, unpublished or deleted parents.
- [x] **`backend/src/modules/catalog/catalog.routes.ts`** — register `/university-directory` and update `/universities/:slug` under the existing `/api/catalog` mount. Validate strict queries, including duplicate locale parameters. Set headers only on canonical successful public responses. No new app mount.
- [x] **`backend/src/lib/public-cache.ts` (new), `backend/src/config/env.ts`** — centralize catalog/discussion header values and canonical request checks. Add separate default-off `PUBLIC_CATALOG_CACHE_ENABLED` and `PUBLIC_FORUM_CACHE_ENABLED` gates. Disabled, legacy, malformed, error and cookie-setting responses must not be shared. Check actual serialized responses including late errors; scope any required final response hook locally. Do not change session policy project-wide.

| Response | Required facts |
| --- | --- |
| Directory item | Existing `id, code, slug, name, sector, status, address, websiteUrl, logoUrl` (localized scalar `name`) |
| University detail | Existing summary + `locale, about, latitude, longitude, placeId, backdropUrl, faculties[]`; preserve nullability. Only expose contact fields if an approved existing UI actually uses them. |
| Faculty | `id, slug, name, status, latitude, longitude, placeId, programs[]` |
| Program | `id, slug, name, level, ects, teachingLanguage, status` from the summary model, not offerings. Verify real enum values against the contract. One card per program even with multiple offerings. |

## Prove it before handoff

- [x] **`backend/test/integration/catalog.universities.test.ts` (new; corrected from `src/modules` to match Vitest discovery)** — use Fastify injection plus isolated Prisma fixtures: 21+ published universities, drafts, archived/deleted records, missing English name/about, a bilingual row with distinct names, an empty university, an empty faculty, repeated child slugs under different parents and a program with multiple offerings. Compare entire returned ID sets to the expected public sets, not draft import counts.
- [x] Verify directory and detail in both languages against the same IDs, including a Bosnian label for an English-taught program. Verify no hidden descendants, duplicates, missing fields, internal data or N+1 query growth when faculty count increases. Confirm 200 empty arrays, 404 unavailable university, 400 invalid locale and legacy callers still working.
- [x] Assert `max-age=60, s-maxage=2592000` on enabled canonical 200s, identical output with opposing cookies, no `Set-Cookie`, and no shared caching for disabled, unkeyed legacy or failed requests. Regression-check the paginated endpoint and autocomplete.
- [x] Run the source plan's backend checks; record sanitized payload samples, ID counts, query counts, header evidence and exit codes.

**STOP:** Report Phase 1 only. Wait for explicit approval of [Phase 2](02-directory-ssr.md).

## Phase 1 implementation evidence · 25 December 2026

Owner approved this phase, isolated database use, and the test-path correction to `backend/test/integration/catalog.universities.test.ts` (Vitest discovers `test/integration`, not `src/modules`). Changed backend files: `src/contracts/catalog.ts`, `src/modules/catalog/catalog.repository.ts`, `catalog.mapper.ts`, `catalog.service.ts`, `catalog.routes.ts`, `src/lib/public-cache.ts` (new), `src/config/env.ts`, and the focused integration test (new). No frontend, production data, Cloudflare or forum behavior was changed.

- Isolated PostgreSQL 18: nine existing migrations applied to a disposable localhost database; no production writes. The owner-specified SQL import was not executed. Static inspection matched 232 imported program rows; levels were `bachelor` and `integrated`, teaching languages `bs` and `en` (all supported by the response schema). Import `ON CONFLICT DO NOTHING` does not prove actual production state.
- `npm test -- test/integration/catalog.universities.test.ts`: **4/4 passed**. Expected and observed: 22 fixture universities returned in both locales, exact public ID set, hidden/draft/archived/deleted parents and hidden children excluded, missing translation fallback, empty faculties and university, repeated child slugs scoped by parents, one program despite two offerings, and same program identity across languages. Response projections exclude unspecified fields; existing pagination and autocomplete return 200. One- and six-faculty trees each took six database queries.
- Cache checks: canonical 200 produced `public, max-age=60, s-maxage=2592000` only with the flag enabled in isolated tests; disabled flag, legacy requests, invalid input, 404 and `Set-Cookie` returned `private, no-store`. Opposing locale cookies did not change an explicit-locale payload. The default cache flags remain off; no edge configuration or purge readiness is established.
- `npm run typecheck` and `npm run build`: **passed**, exit 0. Targeted Biome check passed with one optional-chain advisory. Earlier failures: Vitest did not discover the originally planned source-directory test path; initial fixture setup collided with seeded locale rows; stale generated Prisma types were corrected by regeneration; one test ceiling was adjusted from five to the measured constant six queries.
- Sanitized example: `GET /api/catalog/universities/<fixture-slug>?locale=en` → 200 `{ locale: "en", name: "English … zero", about: "Opis", faculties: [{ slug: "shared", programs: [{ slug: "shared-program", name: "Program 0", teachingLanguage: "en" }] }] }` (excerpt; IDs omitted). The Bosnian counterpart returns the same entity IDs.

**Phase result: API checks passed in the isolated fixture environment.** Real deployment/database contents and edge behavior remain unverified; keep public caching disabled. Frontend directory/detail and program detail remain unimplemented; bookmark Phase 1 remains paused. Stop and seek separate approval for [Phase 2](02-directory-ssr.md).

## Phase 1 refinement & re-verification evidence · 26 December 2026

Owner approved Phase 1 refinements and verification. Modified Phase 1 files only: `backend/src/modules/catalog/catalog.repository.ts` (removed unused `about` selection from `listPublicDirectory`), `backend/src/lib/public-cache.ts` (exported cache-control constants and added defensive `GET`/`HEAD` method check), and `backend/test/integration/catalog.universities.test.ts` (replaced hardcoded `/catalog_phase1` guard with `describe.skipIf(!DATABASE_URL_TEST)` + isolated localhost `*test*`/`catalog_phase1` guard, added `afterAll` fixture cleanup, added `HEAD` cache-header and missing-all-translations `code` fallback assertions).

- Disposable PostgreSQL 18 (`postgres:18-alpine`, loopback `127.0.0.1:55432/catalog_test`, removed immediately via `trap`): all 10 Prisma migrations deployed cleanly; zero writes to local dev or production databases.
- `npm test -- test/integration/catalog.universities.test.ts`: **4/4 passed**, exit 0 (22 fixture universities in both locales, `code` fallback, `HEAD` `public, max-age=60, s-maxage=2592000`, constant <=6 queries for 1- and 6-faculty trees, strict query rejection, legacy private fallback, cleanup).
- `npm test -- test/unit`: **19/19 files, 176/176 tests passed**, exit 0.
- `npm run typecheck`: **passed**, exit 0.
- `npm run build`: **passed**, exit 0.
- `npx @biomejs/biome check` on all 8 Phase 1 files: **passed**, 0 warnings/errors, exit 0.
- Remaining follow-up deferred to Phase 4 by plan scope: skip `sessionPlugin` on the four canonical public GET routes in `backend/src/plugins/session.ts`. Real deployment/database contents and Cloudflare edge behavior remain unverified; keep `PUBLIC_CATALOG_CACHE_ENABLED=false`. Stop and wait for explicit approval of [Phase 2](02-directory-ssr.md).
