# KudaDalje.info frontend

Follow the [repository rules](../AGENTS.md) and the [frontend blueprint](ai/blueprint.md). Paths in backticks below start at the repository root.

Before each task, read `frontend/ai/kudadalje-agent-docs/progress/<branch-name>.md`. Keep slashes in branch names and create the tracker on first use. Read another branch’s tracker when its work affects the task. Append each action using the timestamp and format in the repository rules. Only developers commit and push.

Use React, strict TypeScript, TanStack Start for SSR, TanStack Router for file routes and Tailwind CSS v4. TanStack Query is installed for API data. Shared frontend/API contracts are planned. Avoid `any`.

Design for 360px screens, 44 × 44px touch targets, keyboard navigation and screen readers. Use the theme tokens in `frontend/src/styles/global.css`. The blueprint describes the planned color vision palettes.

## Localization

- Use the project’s [TypeScript translation helper](src/lib/locale.ts). Put shared UI text in `common.json` and feature text in its own namespace under both `frontend/content/locale/bs/` and `frontend/content/locale/en/`. Include titles, validation messages and accessible labels. Keep user-facing strings out of components.
- Match keys, nesting and named placeholders in both files. For a new namespace, add an English JSON type import and a matching entry in `Namespaces`. Check both files explicitly because the types come from English alone.
- Prefer `await getTranslations(context.locale, ["programDetail"])` in a route loader, requesting only the namespaces needed. Use the route locale for rendering, metadata and links. Guard component-level loads against stale responses.
- Follow the [frontend blueprint](ai/blueprint.md#localization) for the namespace list, bilingual catalog fields, quiz content and saved language preferences. Translate descriptive faculty labels and preserve abbreviations in both languages.

## Checks

For frontend code changes, run these checks from `frontend/` and record the results.

```sh
npx @biomejs/biome ci .
npm run check
npm run build
```
