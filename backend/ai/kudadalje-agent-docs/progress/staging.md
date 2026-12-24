2026-12-17 21:58 CET | Codex | Read backend area instructions, blueprint, docker-compose.yml, and backend/Dockerfile; checked current branch | Tracker did not exist; confirmed branch staging
2026-12-17 21:59 CET | Codex | Updated docker-compose.yml | PostgreSQL published only on host loopback at configurable port (default 5432); documented backend host/container port mapping
2026-12-17 21:59 CET | Codex | Fixed backend/Dockerfile base-image package installation | Replaced Debian apt-get commands with Alpine apk for node:24-alpine; no build run per backend area instruction
2026-12-17 21:59 CET | Codex | Reviewed targeted git diff for docker-compose.yml and backend/Dockerfile | Confirmed Redis has no published port; PostgreSQL binds loopback; Dockerfile runtime remains port 3000 with Compose host-port mapping
2026-12-17 22:06 CET | Codex | Checked backend/prisma.config.ts for host-run migration environment loading | Confirmed it loads dotenv/config and reads DATABASE_URL; use a backend-local .env for localhost URL, separate from root Compose .env
2026-12-18 14:34 CET | Codex | Reviewed Markdown API prefixes and the staging tracker | Found six versioned references in four backend documents.
2026-12-18 14:34 CET | Codex | Updated API references in blueprint.md | Documented routes under `/api` without a version segment.
2026-12-18 14:34 CET | Codex | Updated API references in kudadalje-agent-docs/backend-docker-deployment.md | Documented routes under `/api` without a version segment.
2026-12-18 14:34 CET | Codex | Updated API references in kudadalje-agent-docs/progress/feat/auth-api.md | Preserved the historical route mismatch and described the obsolete prefix in words.
2026-12-18 14:34 CET | Codex | Updated API references in kudadalje-agent-docs/recommended_backed_dir_structure.md | Documented routes under `/api` without a version segment.
2026-12-18 14:34 CET | Codex | Verified all seven route edits and rescanned 54 project Markdown files | No old API prefixes remain. Documentation only. No tests or builds run.
2026-12-23 01:17 CET | Codex | Checked project guidance and staging tracker for requested CI inspection | Static workflow review only; no backend execution
2026-12-23 01:17 CET | Codex | Located deployment database and seed steps in _deploy.yml | Identified relevant workflow lines for inspection
2026-12-23 01:17 CET | Codex | Checked seed input default and SSH environment mapping in _deploy.yml | Migration and staging seed are separate steps; no live VPS access or code changes
2026-12-23 01:22 CET | Codex | Inspected deploy-staging.yml trigger defaults and reusable workflow inputs | Compared staging seed conditions with _deploy.yml; no deployment or code changes
2026-12-23 01:22 CET | Codex | Verified GitHub Actions input behavior against GitHub documentation | Manual defaults do not enable seeding on push at line 49
2026-12-23 01:25 CET | Codex | Inspected requested Compose services, Dockerfile, SQL seed operations and package scripts | Compared seed execution path with supplied staging DB and seed settings; static inspection only
2026-12-23 01:26 CET | Codex | Checked demo user identifiers and question update condition for staging guidance | Prepared a read-only database check and manual workflow advice; no live data changes
2026-12-23 01:28 CET | Codex | Inspected run-seed.sh against staging configuration and reported zero-row query | Traced seed script conditions and SQL invocation; no commands run on VPS or code changes
2026-12-23 01:31 CET | Codex | Reviewed staging opt-in and server-side opt-out behavior from workflow context | Identified how to skip seeding without failing deployment; advice only, no workflow changes
2026-12-23 (time not recorded) CET | Claude Code | Generated backend/prisma/catalog/import-occupations.sql from backend/ai/riasec.csv | 127 occupations and 254 bs/en translations; static checks only, SQL not executed, no typecheck or build run; CSV holland_code and programs have no schema column and are not imported
