# KudaDalje.info backend

Never run shell commands, tests, or builds unless explicitly asked. Prefer static reading and editing only.

Follow the [repository rules](../../AGENTS.md) and the [backend blueprint](blueprint.md). Paths in backticks below start at the repository root.

Before each task, read `backend/ai/kudadalje-agent-docs/progress/<branch-name>.md`. Keep slashes in branch names and create the tracker on first use. Read another branch’s tracker when its work affects the task. Append each action using the timestamp and format in the repository rules. Only developers commit and push.

This area contains planning documents for the Fastify API and PostgreSQL database. The backend has no application manifest, migrations or build scripts in this checkout. CI currently skips backend checks. When backend code is added, run the affected typecheck and build and record the results.
