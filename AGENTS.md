# KudaDalje.info

Apply the universal rules below and the guide for each area you work on. Paths in this index start at the repository root.

## Universal rules (apply everywhere)

- Keep the output concise with around 100 words max that contain only important information. Don't put too big of an explanation in the output. Let these 100 words max not be wasted!
- Follow explicit instructions from the project developers.
- Agents must never commit or push, directly or through another tool. Only the developers commit and push.
- After each action, append the actual date and time in Europe/Sarajevo, who did it, what they did and the result to the current branch's tracker. Keep previous entries.
- For code changes, run the affected typecheck and build and record the results.
- Build as if you are senior engineer with 10 years of experience.
- Always use zod for validation

Entry format: `YYYY-MM-DD HH:mm CET/CEST | Actor | Action | Result`

## Localization

- Bosnian (`bs`) is the default. Frontend URLs are unprefixed for Bosnian and start with `/en` for English (`en`). The prefix applies only to frontend routes.
- Supply both languages for new interface text and authored catalog content. Keep IDs, slugs, database keys, enum values and bookmark keys stable across languages. Preserve user submissions in the original language.
- Follow the [frontend guide](frontend/AGENTS.md#localization) for UI dictionaries and local data, or the [backend guide](backend/ai/AGENTS.md#localization) for persisted translations and account preferences.

## How to pick the right files

Start from where the session is opened, then narrow to what you touch:

- Opened in the repo root, working on one area → read that area's `AGENTS.md` first. Do not read the other area.
- Opened inside an area directory → use this index and the area guide listed below.
- Work spans both areas (e.g. an API contract change) → read both area `AGENTS.md` files, but still only the docs each one points to.
- Unsure which area a file belongs to → check the path prefix (`frontend/` vs `backend/`) before reading anything else.

## Frontend

- Rules, stack, conventions, commands: `frontend/AGENTS.md`
- Scope and behaviour: `frontend/ai/blueprint.md`
- Branch tracker: `frontend/ai/kudadalje-agent-docs/progress/<branch-name>.md` (keep slashes in branch names; create on first use)
- Other design/setup notes: everything else under `frontend/ai/`

## Backend

- Rules, stack, conventions, commands: `backend/ai/AGENTS.md`
- Scope and behaviour: `backend/ai/blueprint.md`
- Branch tracker: `backend/ai/kudadalje-agent-docs/progress/<branch-name>.md` (keep slashes in branch names; create on first use)

There is no `backend/AGENTS.md` yet. Until one exists, `backend/ai/AGENTS.md` is the entry point for the backend area.
