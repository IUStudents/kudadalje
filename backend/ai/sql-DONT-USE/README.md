# sql/ — raw SQL Prisma cannot express

Files here are kept for review. Everything in them is already executed by
`prisma/migrations/20261211_init/migration.sql` — do not run them separately.

| File                     | Contents                                                                                                                                                                          | Where it runs   |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| `generated_columns.sql`  | GIN indexes over the generated search columns (`name_search` on universities/faculties/programs/program_translations, `programs.content_tsv`, `program_translations.content_tsv`) | `20261211_init` |
| `functions_triggers.sql` | `replies_sync_question`, `question_votes_sync_score`, `reply_votes_sync_score` triggers                                                                                           | `20261211_init` |

## Fixes applied while translating `schema.sql` (for developer review)

1. **`quiz_results`** (schema.sql line ~378): `user_id uuid REFERENCES users(id) ON DELETE SET NULL;`
   used a semicolon instead of a comma, truncating the table definition. Fixed to a comma in the
   migration; all remaining columns (`r`, `i`, `a`, `s`, `e`, `c`, `holland_code`, …) now belong
   to the table.
2. **`programs` generated columns**: schema.sql declared `name_search`/`content_tsv` on `programs`
   derived from `name`, `name_bs`, `content`, `content_bs` — none of which exist on `programs`
   (the text lives in `program_translations`). The broken columns were removed from `programs`;
   `program_translations.name_search` and `program_translations.content_tsv` (which are valid)
   are kept. If program-level search across translations is needed, add the text columns to
   `programs` or search `program_translations` via `$queryRaw`.
3. **`users_university_code_idx`**: schema.sql created this index on `users (university_code)`;
   `users` has no `university_code` column. The index was dropped from the migration.

## Intentional removals per recommended_backed_dir_structure.md §5.1

- `set_updated_at()` function + its six `*_updated_at` triggers — replaced by Prisma `@updatedAt`.
  **All writes must go through Prisma** so `updated_at` stays correct.
- `BEGIN;` / `COMMIT;` — Prisma wraps each migration in a transaction.
- The `server_version` DO-block and `ALTER DATABASE ... SET timezone` — PG18 is enforced via
  docs/CI; timezone is set through `DATABASE_URL` (`?options=-c%20timezone%3DUTC`).
- The `slug_text` domain — columns are plain `text` with the regex/length CHECK re-added by hand
  on every slug column (`universities`, `faculties`, `programs`, `occupations`).
