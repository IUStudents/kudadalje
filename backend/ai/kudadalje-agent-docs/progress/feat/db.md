# feat/db

2026-12-10 23:57 CET | Antigravity | Reviewed `backend/schema.sql` against PostgreSQL 18+ and `backend/ai/blueprint.md` and wrote `backend/schema_changed.md` | Documented 7 groups of fatal syntax/execution errors, 8 logical/integrity bugs, combined-table design reviews (`users`, `program_offerings`, `status` vs `deleted`, `moderation_actions` vs `audit_log`), drop/modify recommendations, and exact SQL fixes. No `backend/schema.sql` edits were made; no backend typecheck/build exists in this checkout.
