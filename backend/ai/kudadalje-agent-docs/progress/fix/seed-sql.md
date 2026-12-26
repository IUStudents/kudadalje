# Branch Progress: `fix/seed-sql`

- `2026-12-26 18:14 CET | Antigravity | Replaced hardcoded synthetic university, faculty, and program UUIDs in backend/prisma/seed/seed.sql with dynamic lookups against imported catalog rows (with null/empty-catalog guards) while keeping no catalog inserts in seed.sql | Updated seed.sql to resolve users_faculty_fkey, users_program_fkey, questions_university_id_fkey, and audit_log_university_id_fkey; typecheck/build/DB checks not run per backend static-only execution rule`
