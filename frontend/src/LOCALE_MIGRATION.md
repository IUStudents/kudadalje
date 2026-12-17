# Locale migration guide (TanStack Start)

You are migrating ONE file at a time to the new i18n setup. Follow these rules.

## Architecture

- `/about` is Bosnian (`bs`, default). `/en/about` is English (`en`).
- All localized pages live in `src/routes/{-$locale}/`.
- `src/routes/{-$locale}/route.tsx` puts `locale` in route context and loads the `common` namespace.
- Translations are in `content/locale/{en,bs}/<namespace>.json`.
- `__root.tsx` is ABOVE the locale route and has no locale context or translations.
- API paths (`/api/...`) are never localized.

`getTranslations` is async and takes two arguments:

```ts
const t = await getTranslations(locale, ["about", "quiz"]);
t.about.title; // namespace (file name), then key inside that file
```

Namespace names equal file names, e.g. `"universityDetail"`, accessed as `t["universityDetail"]`.

## Step 1: Identify the file type and apply its pattern

### A. Page in `routes/`

Before:

```tsx
export const Route = createFileRoute("/about")({
	component: About,
	head: () => ({
		meta: [
			{
				title: `${getTranslations(defaultLocale).about.title} · KudaDalje.info`,
			},
		],
	}),
});

function About() {
	const { title, body } = getTranslations(defaultLocale).about;
	const locale = defaultLocale;
}
```

After:

```tsx
export const Route = createFileRoute("/{-$locale}/about")({
	component: About,
	loader: async ({ context }) => ({
		locale: context.locale,
		t: await getTranslations(context.locale, ["about"]),
	}),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [{ title: `${loaderData.t.about.title} · KudaDalje.info` }]
			: [],
	}),
});

function About() {
	const { locale, t } = Route.useLoaderData();
	const { title, body } = t.about;
}
```

- Load only the namespaces this page uses.
- If the page already has a loader, merge into it. Keep its existing data and update consumers if the return shape changes.
- Preserve existing `beforeLoad`, `validateSearch`, `loaderDeps` and other options (including the saved-locale redirect in `index.tsx`).
- Only set a title if the page has a suitable title key. Otherwise the root title is the fallback.

### B. Shared component rendered inside the locale route (Header, Footer, menus)

```tsx
import { getRouteApi } from "@tanstack/react-router";

const localeRoute = getRouteApi("/{-$locale}");

function Header() {
	const { locale } = localeRoute.useRouteContext();
	const { common } = localeRoute.useLoaderData().t;
	const t = common.header;
}
```

- Get `locale` from route context. Remove `locale = "en"` defaults. Remove a `locale` prop only if all its callers can be updated too; otherwise report it.
- Only `common` is available this way. If the component needs another namespace, pass the translations from the page as props, or (if it appears on every page) add the namespace to the loader in `route.tsx`.

### C. Plain function or data file (`data/navigation.ts`, helpers)

No hooks and no `getTranslations` calls. Accept `locale` and the needed strings as parameters.

```ts
type NavLabels = Record<keyof typeof NAV_HREFS, string>;

export function getPrimaryNav(locale: Locale, t: NavLabels): NavLink[] {}
```

Update the callers, or list them if they are outside this file.

### D. Anything that can render outside the locale route (`__root.tsx`, `NotFound`, root error components)

Do NOT use `localeRoute.useLoaderData()` here, as the data may not exist. Derive the locale from the URL and use static fallback text, or report that it needs a decision.

## Step 2: Localize links and navigation

Check `Link`, `<a>`, `navigate`, `redirect`, hrefs from JSON, and string paths.

- Typed route links: `<Link to="/{-$locale}/about" params={(prev) => ({ ...prev })}>`
- Dynamic string paths: use `localizeHref(href, locale)` from `data/navigation.ts`, which should be:

```ts
export function localizeHref(href: string, locale: Locale): string {
	if (locale !== "en" || !href.startsWith("/") || href.startsWith("//")) {
		return href;
	}
	return href === "/" ? "/en" : `/en${href}`;
}
```

- Localize each path exactly once.
- Do not localize external URLs, `mailto:`, `tel:`, `#hash`, static assets or `/api`.
- Hrefs stored in JSON stay unprefixed and are localized at render time.
- Verify that the target route exists (e.g. `/signup` vs `/register`, `/login` vs `/auth/login`). Report mismatches and don't invent routes.
- Language switcher: change the `locale` param (`"en"` or `undefined`) and call `saveLocale(...)` on click.

## Step 3: Translation keys

- Replace user-facing hardcoded text (including `aria-label`, `placeholder`, `alt`, validation messages) with keys.
- Every new key must be added to BOTH `en` and `bs`. Types come from `en`, so TypeScript will not catch a key missing in `bs`.
- Reuse existing keys where possible. Never invent a key path without checking the JSON file.
- A new namespace file needs an `import type` and an entry in `Namespaces` in `lib/locale.ts`.

## Rules

- Change only what the migration requires. No redesigns, restyling or unrelated refactors.
- Do not edit `routeTree.gen.ts`.
- Do not silence errors with `any`, `@ts-ignore` or unsafe casts.
- Watch for variable shadowing: `t` from the loader is the namespace map, while `t = common.header` is one section.
- If something is unclear or a required file is missing, ask instead of guessing.
