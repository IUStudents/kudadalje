# KudaDalje.info backend

Never run shell commands, tests, or builds unless explicitly asked. Prefer static reading and editing only.

Follow the [repository rules](../../AGENTS.md) and the [backend blueprint](blueprint.md). Paths in backticks below start at the repository root.

Before each task, read `backend/ai/kudadalje-agent-docs/progress/<branch-name>.md`. Keep slashes in branch names and create the tracker on first use. Read another branch’s tracker when its work affects the task. Append each action using the timestamp and format in the repository rules. Only developers commit and push.

The Fastify API uses Zod for contracts and Prisma with PostgreSQL for persistence. See [the application](../src/app.ts), [schema](../prisma/schema.prisma) and [package scripts](../package.json). For backend code changes, run the affected typecheck and build only when explicitly asked. Record the results or note which checks were not run under the execution rule above.

## Localization

- Reuse `localeSchema` from `backend/src/contracts/common.ts` for `bs` and `en`. The saved `User.locale` defaults to `bs`. Keep this preference separate from the frontend URL and `Program.teachingLanguage`.
- Store catalog text in the corresponding Prisma translation model, keyed by entity ID and locale. Keep shared facts on the base entity or offering. Maintain paired `bs` and `en` seed rows in `backend/prisma/seed/seed.sql` and preserve user-authored text as submitted.
- Check [translation fields and query behavior](blueprint.md#localization) before changing a response. Catalog and comparison queries currently select Bosnian explicitly, even when the account preference is English.
