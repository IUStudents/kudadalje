# Phase 1 - Database Readiness and Contracts

**Gate: implement this phase only after explicit user approval. Stop after its verification.**

## Goal

Confirm that PostgreSQL can match English and Bosnian names, including `č`, `ć`, `š`, `đ`, and `ž`, through the existing generated normalized columns and GIN trigram indexes. Add only the contract types and constants that later phases need.

## Tasks

Keep each numbered task near 50-100 changed lines. Split a task rather than broadening its file scope.

1. Inspect `../../../../../prisma/migrations/20261211_init/migration.sql` and `backend/prisma/schema.prisma` against the findings in the source plan. Run targeted SQL checks for `norm_text('č ć š đ ž')`, `norm_text` on English text, and a 3-character trigram predicate. Confirm the function is immutable and the generated columns stay synchronized on inserts/updates.
2. If the accent checks fail, add one focused migration at `backend/prisma/migrations/<timestamp>_catalog_search_normalization/migration.sql`, update `../../../../../prisma/schema.prisma` only when its generated expression must change, and rebuild affected generated values/indexes as part of the migration. Do not change normalization speculatively.
3. In `../../../../../src/contracts/catalog.ts`, add the search query schema, discriminated result item schemas, response schema, and inferred types. Enforce trimmed query length `3..80`, locale `bs|en`, and limit `10..20` with default `10`.
4. Add named search constants only if they are not better represented directly in the contract schema. Keep the rate limit and query lengths discoverable and avoid duplicating numeric literals in later route code.

## Required Checks

- Validate that `ČĆŠĐŽ` and lowercase variants match the same normalized names.
- Validate that English input can match a Bosnian entity and Bosnian input can match an English entity.
- Validate that a query shorter than 3 characters, longer than 80 characters, invalid locale, and limit outside 10..20 are rejected by the contract.
- Run backend typecheck and build after any TypeScript/schema changes. Run the migration check against a disposable/test database if a migration was added.

## Stop Condition

Record the exact normalization result, index readiness, changed files, and check results in both trackers. Do not implement the route, repository query, frontend hook, or UI until the user approves Phase 2.
