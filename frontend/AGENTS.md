# KudaDalje.info frontend

Follow the [repository rules](../AGENTS.md) and the [frontend blueprint](ai/blueprint.md). Paths in backticks below start at the repository root.

Before each task, read `frontend/ai/kudadalje-agent-docs/progress/<branch-name>.md`. Keep slashes in branch names and create the tracker on first use. Read another branch’s tracker when its work affects the task. Append each action using the timestamp and format in the repository rules. Only developers commit and push.

Use React, strict TypeScript, TanStack Start for SSR, TanStack Router for file routes and Tailwind CSS v4. TanStack Query is installed for API data. Shared frontend/API contracts are planned. Avoid `any`.

Keep UI strings in `frontend/content/i18n/bs.json` and `frontend/content/i18n/en.json`. Design for 360px screens, 44 × 44px touch targets, keyboard navigation and screen readers. Use the theme tokens in `frontend/src/styles/global.css`. The blueprint describes the planned color vision palettes.

For frontend code changes, run these checks from `frontend/` and record the results.

```sh
npx @biomejs/biome ci .
npm run check
npm run build
```
