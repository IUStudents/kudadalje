# Catalog Search Implementation Plan

This is the source plan for bilingual autocomplete search over universities and programs. It is intentionally scoped to the existing catalog module, the two `SearchPill` consumers, and the existing PostgreSQL normalization/index strategy.

**Status · 25 December 2026.** Planned. The [catalog router](../src/modules/catalog/catalog.routes.ts) exposes university and program lists and university detail. The shared [search input](../../frontend/src/components/ui/SearchPill.tsx) accepts and clears text. The autocomplete endpoint, client requests and result navigation are still pending. Existing list queries do not enforce published status. Keep the publication checks below in scope.

## Mandatory Agent Rule

**Implement only the phase explicitly approved by the user. Do not start, prepare, or partially implement a later phase until the user approves it. Complete the current phase's tests and verification before requesting approval for the next phase.**

Each phase has a separate file:

1. [Phase 1 - database readiness and contracts](catalog-search-phase-1.md)
2. [Phase 2 - backend search route](catalog-search-phase-2.md)
3. [Phase 3 - frontend request state](catalog-search-phase-3.md)
4. [Phase 4 - search UI and navigation](catalog-search-phase-4.md)
5. [Phase 5 - integrated verification and performance](catalog-search-phase-5.md)

## Current Findings

- `UniversityTranslation.nameSearch` and `ProgramTranslation.nameSearch` are generated with `norm_text(name)` and have GIN `gin_trgm_ops` indexes.
- The initial migration enables `unaccent` and `pg_trgm` and defines `norm_text` as lowercase plus accent removal, with an additional `dj` to `d` replacement.
- The current catalog list SQL joins Bosnian translations unconditionally.
- The current catalog list SQL compares raw input to normalized `name_search`; the new endpoint must normalize the query with the same database function before using `ILIKE`.
- The frontend root loader derives `bs` from unprefixed routes and `en` from `/en`. The locale cookie is synchronized separately and must not override the active URL locale for displayed result names.
- `requestJson` already accepts `RequestInit`, so an `AbortSignal` can be passed without adding a second fetch helper.
- The global Fastify rate limit is `120` requests per minute. Search needs a stricter route-level limit.

## Non-Goals

- Do not replace the existing catalog data model.
- Do not search faculty names, descriptions, content, forum posts, or occupations in this feature.
- Do not expose draft or deleted catalog entities in the public search endpoint.
- Do not make the browser's abort signal responsible for stopping PostgreSQL work. Aborting only prevents stale browser results from being applied; SQL must remain cheap through a minimum query length, a small result limit, indexed predicates, and no count query.
- Do not refactor unrelated catalog list/detail endpoints unless a focused regression shows that a shared normalization change is required.

## Product Contract

The public endpoint is:

```text
GET /api/catalog/search?q=<text>&locale=<bs|en>&limit=<10..20>
```

`locale` is optional at the HTTP boundary only to support a validated cookie fallback. The frontend must always send the active route locale explicitly. Precedence is:

1. `query.locale`, when it is `bs` or `en`.
2. The browser `kd_locale` cookie when it is `bs` or `en`.
3. `bs` as the safe default.

The URL remains authoritative in the frontend: `/` sends `bs`, and `/en` sends `en`. A cookie may cause the existing app-level locale redirect, but it must never make an unprefixed route render English result names.

### Validation limits

- Trim surrounding whitespace and collapse repeated internal whitespace before searching.
- Require at least 3 characters after trimming.
- Reject more than 80 characters with a normal Zod validation error.
- Accept only `bs` or `en` for locale.
- Default `limit` to 10 and enforce `10 <= limit <= 20` on the server.
- Use a route-level rate limit of 60 requests per IP per minute, in addition to the global limit.
- Do not return a `total` count for autocomplete.

### Response shape

Use one discriminated `items` array so the server enforces one total limit:

```ts
{
  query: string;
  locale: "bs" | "en";
  items: Array<
    | { type: "university"; id: string; slug: string; name: string }
    | {
        type: "program";
        id: string;
        slug: string;
        name: string;
        universitySlug: string;
        facultySlug: string;
        universityName: string;
      }
  >;
}
```

Only the requested locale's `name` and `universityName` may be returned. English and Bosnian rows may both satisfy the match predicate, but the active-locale row is the only visible row.

## SQL Design

Use one repository `$queryRaw` statement with a `UNION ALL` between university and program candidates. The query must:

1. Compute the normalized search value with `norm_text($q)`.
2. Join the active locale translation for the displayed name.
3. Use `EXISTS` against both `bs` and `en` translations to allow a user to type either language.
4. Match with `translation.name_search ILIKE '%' || normalized_query || '%'` so the existing trigram indexes can be used.
5. Filter `status = 'published' AND deleted = false` for universities and programs.
6. Join `faculties` and `universities` for program navigation slugs and the active-locale university name.
7. Order exact/prefix-like and similarity matches before a deterministic active-locale name order.
8. Apply one final `LIMIT $limit` after the union.

Do not use a count query. Do not interpolate SQL identifiers or raw user input. Use Prisma tagged parameters for query, locale, and limit. Verify the final SQL with `EXPLAIN (ANALYZE, BUFFERS)` on representative 3+ character queries and confirm the trigram indexes are eligible for the match predicates.

## File Ownership

The implementation should stay in these files unless a test or generated migration requires an adjacent file:

- Backend contracts: `../../../../../src/contracts/catalog.ts`
- Backend route: `../../../../../src/modules/catalog/catalog.routes.ts`
- Backend business logic: `../../../../../src/modules/catalog/catalog.service.ts`
- Backend SQL and repository row type: `../../../../../src/modules/catalog/catalog.repository.ts`
- Backend response mapping: `../../../../../src/modules/catalog/catalog.mapper.ts`
- Backend constants, if needed: `../../../../../src/config/constants.ts`
- Database normalization/index migration, only if Phase 1 proves it is needed: `backend/prisma/migrations/<timestamp>_catalog_search_normalization/migration.sql`
- Prisma schema reflection, only if the migration changes generated columns/index metadata: `../../../../../prisma/schema.prisma`
- Frontend API contract and fetch function: `../../../../../../frontend/src/lib/api.ts`
- Shared request/state hook: `../../../../../../frontend/src/components/search/useCatalogSearch.ts`
- Suggestion rendering: `../../../../../../frontend/src/components/search/SearchSuggestions.tsx`
- Shared input/form behavior: `../../../../../../frontend/src/components/ui/SearchPill.tsx`
- Header integration: `../../../../../../frontend/src/components/header/HeaderSearch.tsx` and `frontend/src/components/header/Header.tsx`
- Home integration: `../../../../../../frontend/src/components/home/Hero.tsx`
- Both locale dictionaries: `../../../../../../frontend/content/locale/bs/common.json` and `frontend/content/locale/en/common.json`

Do not add a second catalog client, duplicate locale parser, or a new global state store.

## Task Size Rule

Each numbered implementation task in the phase files should target roughly 50-100 changed lines of code. If a task grows beyond that range, split it into a smaller task within the same approved phase, finish and verify the first task, and do not use the split as permission to begin a later phase.

## Verification Standard

Every phase must leave the worktree in a verifiable state and record results in both branch trackers:

- `../../fix/settings-account-menu.md`
- `../../../../../../frontend/ai/kudadalje-agent-docs/progress/fix/settings-account-menu.md`

Backend checks, when the approved phase changes backend code, are run from `../../../../..`:

```sh
npm run typecheck
npm run build
```

Frontend checks, when the approved phase changes frontend code, are run from `../../../../../../frontend`:

```sh
npx @biomejs/biome ci .
npm run check
npm run build
```

Run focused tests before broad checks. Keep output capped and report failed checks rather than hiding them. Do not commit or push.

## Phase 5 Verification Notes

- Backend search tests passed: 6 tests, including mapping, locale precedence, SQL shape, validation, accepted limits 10/20, rejected limits 9/21, concurrent rate limiting, and bounded successful results.
- Frontend search tests passed: 13 tests covering debounce, minimum length, immediate submit, stale-response protection, locale changes, previous-result retention, keyboard/pointer selection, loading/empty/error states, Escape, and outside dismissal.
- Backend typecheck/build and frontend Biome/check/build passed on December 25, 2026. The frontend build retains the existing large-client-chunk warning.
- The configured PostgreSQL endpoint did not return a response to `psql` on December 25, 2026, so seeded bilingual row checks and `EXPLAIN (ANALYZE, BUFFERS)` plans could not be captured. The repository SQL-shape test confirms the intended tagged `UNION ALL`, bilingual `EXISTS` predicates, published/deleted filters, and one final limit, but it does not replace live planner evidence.
- No Playwright package or Chromium binary is installed in the frontend workspace, so a real throttled browser run was unavailable. The jsdom hook/component tests cover the browser-state race and interaction requirements; a browser prerequisite remains for final visual/network verification.
