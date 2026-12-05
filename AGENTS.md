# KudaDalje.info

This file is an index. It holds no rules of its own — every instruction lives in the area files below. Pick them based on where the session was opened and what you are working on.

## Universal rules (apply everywhere)

- Follow explicit instructions from the project developers.
- Agents must never commit or push, directly or through another tool. Only the developers commit and push.
- After each action, append the actual date and time in Europe/Sarajevo, who did it, what they did and the result to the current branch's tracker. Keep previous entries.
- For code changes, run the affected typecheck and build and record the results.
- Build as if you are senior engineer with 10 years of experience.

Entry format: `YYYY-MM-DD HH:mm CET/CEST | Actor | Action | Result`

## How to pick the right files

Start from where the session is opened, then narrow to what you touch:

- Opened in the repo root, working on one area → read that area's `AGENTS.md` first. Do not read the other area.
- Opened inside an area directory (e.g. `frontend/`) → that area's `AGENTS.md` and this file load automatically. The other area is never read.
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
