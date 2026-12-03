# KudaDalje.info

Paths below are relative to the Git repository root. Follow `blueprint.md` for MVP scope, page behaviour and permissions.

## Stack and conventions

- Frontend: React, TanStack Router for routing, TanStack Query for API data, Tailwind CSS v4.
- Use strict TypeScript across the app. Keep shared API contracts in `shared/types.ts` and avoid `any`.
- Put UI strings in both `content/i18n/bs.json` and `content/i18n/en.json`. Design for 360px, 44×44px touch targets, keyboard and screen readers. Use theme tokens for light, dark and colorblind palettes.

## Working rules

1. Before every task, read this file and the current branch’s tracker at `ai/kudadalje-agent-docs/progress/<branch-name>.md`. Keep slashes in branch names. For `feat/ui-skeleton`, read `kudadalje-agent-docs/progress/feat/ui-skeleton.md`. Create the tracker on first use. Read another branch’s tracker when its work affects the task.
2. Follow explicit instructions from the project developers. Agents must never commit or push, directly or through another tool. Only the developers commit and push.
3. After each action, append the actual date and time in Europe/Sarajevo, who did it, what they did and the result to the current branch’s tracker. Keep previous entries.
4. For code changes, run the affected typecheck and build and record the results.

Entry format: `YYYY-MM-DD HH:mm CET/CEST | Actor | Action | Result`.
