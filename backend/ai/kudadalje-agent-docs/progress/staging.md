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
2026-12-21 13:35 CET | Claude | Ran git pull on staging | Fast-forward 6be2760..004304e: 27 files, login API connection, api.ts, DashboardPage, users routes fixed to /me
2026-12-22 16:53 CET | Claude | Statically reviewed backend auth, users, catalog, compare and forum modules | Findings reported to the developer. No backend checks run, per the backend execution rule. No application code changed.
