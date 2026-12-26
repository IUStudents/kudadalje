# KudaDalje.info — MVP blueprint

KudaDalje helps high school students choose a program at a Sarajevo university. The catalog covers UNSA, IUS, SSST and International Burch University (IBU).

**Staging review · 26 December 2026.** This page describes the checked-in implementation on `feat/uni-full-api` (Phases 1–6 verified in isolated local fixtures; live staging and production rollout remain pending). See the [delivery plan](OneWeekMVPDeliveryPlan.md) and [edge runbook](../../backend/ai/kudadalje-agent-docs/progress/feat/universities-ssr-plan/edge-runbook.md) for open integration and release checks.

## Architecture

TanStack Start renders the React frontend with SSR. TanStack Router maps files to URLs and Tailwind CSS v4 provides the theme. Each SSR request gets a separate router and TanStack Query client. University directory and detail routes load published, localized data during SSR via `PUBLIC_API_ORIGIN` from the public catalog API (`private, no-store` HTML). Homepage curated links, `/compare`, and local fallback program pages still use local catalog data; program pages missing from local data load in the browser from `/api/catalog/programs/:uni/:faculty/:program`.

| Location (repository root) | Contents |
| --- | --- |
| `frontend/src/routes/` | File routes and the root HTML document |
| `frontend/src/components/`, `frontend/src/layouts/` | Page components, shared UI and layouts |
| `frontend/src/styles/global.css` | Theme tokens including display and body fonts |
| `frontend/src/data/` | Navigation, homepage content and the local university catalog with sample forum threads |
| `frontend/content/locale/` | Shared and feature-specific UI dictionaries grouped by locale and namespace |
| `frontend/content/quiz/`, `frontend/src/lib/quiz/` | Quiz questions and scoring logic |

## Current frontend

| Public route | Behavior in this checkout |
| --- | --- |
| `/` | Hero, six curated program links from the local catalog, the scrolling university logo and acronym strip (`UniversityStrip`), How It Works and Beta Feedback |
| `/about` | About page |
| `/universities`, `/universities/$uni` | SSR-rendered published university directory and detail pages from `/api/catalog/university-directory` and `/api/catalog/universities/:slug`, with [responsive campus overview](UniversityDetailLayout.md), linkable faculty tabs (0 extra tab GETs), program anchors, demo bookmarks, [split public/private discussions with lazy replies and owner reply deletion](ForumReplies.md) and forum links to public profiles |
| `/programs` | Coming-soon directory |
| `/programs/$uni/$faculty/$program` | Localized program, institution, admission facts, advantages, disadvantages, bookmark and return link to the exact faculty card |
| `/programs/$program` | Legacy link. Unique slugs redirect to detail, ambiguous slugs to universities and legacy category links to the directory. Unknown slugs return 404. |
| `/compare` | [Compare two local offerings](Compare.md) with cascading selectors. Desktop shows side-by-side results. Mobile and tablet use collapsible cards and category tabs. |
| `/quiz` | Interest questionnaire with three matching occupations from `/api/quiz/recommendations`, links to their study programs, [text sharing and PDF/PNG downloads](QuizResultsExport.md) and separate tab-local progress for guests and each demo account |
| `/privacy` | [Privacy Policy](LegalPages.md#task-7--privacy-policy) for the demo with 13 sections, stable section IDs and manual Cookie Settings |
| `/terms` | [Terms of Use](LegalPages.md#task-8--terms-of-use) for the demo with 15 sections and the shared responsive contents navigation |
| `/contact` | Validates the fields and opens an email draft |
| `/login`, `/signup`, `/signup/verification` | API registration, optional email verification and resend, then a separate login. Signed-in visitors to Login go to My profile. |
| `/dashboard` | Owner profile and saved quiz summaries from `/api/users/me`. Posts (default), Replies and Bookmarks use paginated API reads. The `tab` query parameter selects a section, including Results. |
| `/profile/$username` | Reads the public profile API. Guests see a sign-in notice for members-only profiles. Unknown members show the missing-page state. |
| `/settings` | Authenticated Profile (default), Account, Security and Notifications tabs use `/api/users/me/settings` subroutes. Includes CSV export, password changes and session management. Two-factor authentication is unavailable. |
| `/survey` | Local preview of the beta feedback form |

Page components compose the header and footer explicitly. The homepage passes `showSearch={false}` in both languages. Its header, menu and footer logos scroll back to the hero without changing browser history. Reduced motion skips the animation. Elsewhere the logos link to the localized homepage. Use the [homepage](../src/routes/%7B-$locale%7D/index.tsx) as a layout reference and the [university handoff](Universities.md) for directory and detail behavior.

From 1024px, the [header search](../src/components/header/HeaderSearch.tsx) expands left toward the quiz link and focuses the shared homepage [search pill](../src/components/ui/SearchPill.tsx). The field uses the shorter localized search label in narrow spaces. Clear or Escape empties the query. Escape on an empty header field closes it and restores focus to the trigger. Clicking outside, leaving with the keyboard, navigating or shrinking below desktop width dismisses the header search and discards its draft. Both search fields support typing and clearing only. Enter leaves the page unchanged.

For signed-in navigation, public profiles, the dashboard and settings, read the [dashboard handoff](Dashboard.md). It links the Penpot boards and records where the current UI takes precedence. Follow the [university selector](../src/components/universities/FacultyPrograms.tsx) for both account pages, with a dropdown below 1024px and tabs from 1024px.

The routes above use Bosnian by default. Prefix them with `/en` for English. See [Localization](#localization) for routing and text storage. The root document applies the saved theme before first paint, falling back to the system preference. Dark colors are defined under `:root.dark`.

The [campus map](GoogleMapsIntegration.md) reads live university and faculty coordinates from `PublicUniversityDetail` with runtime `CampusMapsConfig` (`CAMPUS_MAPS_ENABLED`, `GOOGLE_MAPS_BROWSER_KEY`, `GOOGLE_MAPS_MAP_ID`). Multi-location universities (UNSA) sync their single coral pin (`#E26D5C`) to the active `?faculty=` tab, while single-campus universities show their campus pin. When enabled, the map auto-loads after hydration, syncs `colorScheme` (`LIGHT` | `DARK`) with the header theme toggle while preserving pan/zoom, and opens Google Maps directions in a new tab or mobile app on map/pin click.

### MVP targets

The following table includes planned pages and extensions to existing screens.

| Page | First version |
| --- | --- |
| `/` | Campus hero, university/program search, popular fields, how it works and a quiz entry point. |
| `/universities`, `/universities/$uni` | Public/private filter, location, accreditation, faculties/programs and the university’s forum threads. |
| `/programs`, `/programs/$uni/$faculty/$program` | Program directory and detail with tuition, duration, teaching language, entrance exam, pros/cons and “What nobody tells you!” where the team has sourced content. |
| `/compare` | Compare programs side by side on desktop. On mobile, keep the two-program selector and category tabs and stack values vertically. |
| `/quiz` | A single questionnaire about interests, subjects, budget and goals. Rank programs using simple answer weights. Show the university and a short reason beside each match. Guests can see results immediately. |
| `/login`, `/signup` | Register as `user` or `student`, verify email when required and sign in with an email address or username and password. |
| `/dashboard` | My profile with owner-only Posts, Replies and Bookmarks. High school students also see their latest quiz results. |
| `/settings` | Profile, Account, Security and Notifications preferences. |
| `/survey` | Short anonymous survey for high school students. Ask how easy it was to find a program and how useful the site was (1–5 each). Add optional “What did you like?” and “What didn’t you like?” fields. |

**Forums and bookmarks.** [Task 13](ForumReplies.md) connects questions, editing, deletion, nested replies, owner reply deletion and author profiles to Fastify, splitting public content projections (`GET /api/forum/public/...`) from private live metadata (`POST /api/forum/universities/:slug/discussion-state`). [Task 14](ForumVoting.md) adds net scores and per-member voting on other authors’ questions and replies in open discussions. Votes sit on the right below the divider. Question authors manage open posts from the three-dot menu beneath the date. Only published, non-deleted universities have a forum. The public feed reveals 20 questions at a time locally; expanding a question lazily loads its visible replies, with up to five levels below each direct reply. Dashboard activity and Settings CSV exports use server records. Bookmark buttons and quiz progress still use local demo state.

**Accessibility.** Design from 360px with touch targets of at least 44 × 44px. Offer selectable palettes for red–green and blue–yellow color vision differences alongside light/dark themes. Use text or icons as well as color for errors, selected items and comparison differences. Give forms visible labels, use semantic headings and landmarks, and announce quiz results and new chat replies. Test the quiz and forum with keyboard navigation and a screen reader in BS and EN.

**AI chat.** A small Q&A panel answers catalog and navigation questions in the chosen language. Fastify sends the question and relevant catalog entries to the model. Link to the relevant detail page and say when the catalog lacks the answer. Keep the API key on the backend and chat history in the open session only.

## Localization

### Route locale and navigation

The [header language switcher](../src/components/header/LanguageSwitch.tsx) shows the destination language beside the theme button on desktop and mobile. **EN** adds the English prefix and **BS** removes it. The route determines the rendered language. The switcher preserves the page, search parameters, anchor and scroll position, dropping signup verification tokens. It writes the browser-managed [`kd_locale` cookie](../src/lib/localeCookie.ts) and leaves the account preference and theme unchanged.

For unprefixed `/universities` and `/universities/$uni` requests carrying `kd_locale=en`, [server.ts](../src/server.ts) returns a pre-SSR `307` (`Cache-Control: private, no-store`) redirect to the `/en` equivalent (preserving query parameters) so Bosnian HTML never flashes; university SSR HTML also returns `private, no-store`. After hydration on other routes, `LocaleCookieSync` in the root document replaces an unprefixed URL with its English equivalent when `kd_locale=en`, retaining the query and hash. An explicit `/en` URL stays English even with a Bosnian preference. The backend does not set this cookie.

The [optional locale route](../src/routes/%7B-$locale%7D/route.tsx) sets `context.locale` for its children. For example, `/universities/ius` uses `bs` and `/en/universities/ius` uses `en`. An explicit `/bs` prefix is invalid. The [root document](../src/routes/__root.tsx) sets `<html lang>` and loads `common` for shared UI. The locale route also loads `common` for cookie preferences.

Preserve the locale on internal links. For typed routes under `/{-$locale}`, pass `locale: locale === "en" ? "en" : undefined` in `params`. Use [programLink](../src/data/navigation.ts) for program detail links or `localizeHref(href, locale)` for unprefixed internal paths. Keep slugs, faculty IDs, anchors and bookmark keys the same in both languages.

### UI dictionaries

The project's [TypeScript helper](../src/lib/locale.ts) loads JSON lazily with Vite's `import.meta.glob`. Each namespace has one file in [bs](../content/locale/bs/) and one in [en](../content/locale/en/). The filename supplies the namespace. Write the message keys directly at the JSON root.

| File in each language directory | Text it owns |
| --- | --- |
| `common.json` | Header, footer, mobile navigation, search placeholder and clear button, shared bookmark actions, cookie preferences, shared legal labels and missing pages |
| `about.json` | About page title and body |
| `academicLabels.json` | Name prefixes, degrees, professional titles and their abbreviations |
| `auth.json` | Login, signup, role choices and form errors |
| `compare.json` | Program selectors, overview, category tabs, comparison status, differences and new-tab labels |
| `contact.json` | Contact form, validation and email draft |
| `home.json` | Homepage title, hero, popular programs heading, steps and beta feedback |
| `privacy.json` | Privacy Policy, description and ordered sections |
| `profile.json` | Dashboard, public profiles, roles, activity, bookmarks and saved results |
| `programDetail.json` | Study fields, facts, bookmark actions, pros and cons, missing data and sources |
| `quiz.json` | Quiz controls, preferences, results, sharing, exports, and explanations |
| `settings.json` | Profile, account, security and notification settings |
| `survey.json` | Beta survey questions, ratings and validation |
| `terms.json` | Terms of Use, description and ordered sections |
| `universityDetail.json` | Campus photo caption, university facts, map actions and status, program counts, forum questions and validation |
| `universityDirectory.json` | Directory introduction, filters and university cards |

Reuse an existing namespace for related text, including accessible names, errors and page titles. For a new namespace, create both JSON files and register it in `locale.ts`. Follow the existing `programDetail` example.

1. Import the English file with `import type programDetail from "../../content/locale/en/programDetail.json"`.
2. Add `programDetail: typeof programDetail` to `Namespaces`. The exported `Namespace` and `Translations<N>` types derive from that map.

Compare both files for matching keys, nesting and placeholders. For example, `quiz.progress` uses `{current}` and `{total}` in both languages. Use the quiz's [formatMessage](../src/lib/quiz/format.ts) for named values in quiz text. The English imports supply the types only. The helper throws on a missing file and provides no runtime key validation or automatic language fallback.

### Loading text

Prefer a route loader for server-rendered content and metadata. Import `getTranslations` from `frontend/src/lib/locale.ts` and request only the namespaces needed. A loader in the route options can return the dictionary alongside the locale.

```tsx
loader: async ({ context }) => ({
    locale: context.locale,
    t: await getTranslations(context.locale, ["programDetail"]),
}),
```

With this loader, read `t.programDetail.back` from `Route.useLoaderData()`. Build the title in `head` from localized `loaderData`. See the [homepage loader](../src/routes/%7B-$locale%7D/index.tsx) and the [program route](../src/routes/%7B-$locale%7D/programs/$uni.$faculty.$program.tsx), which also resolves the localized program name.

Some components load text after mounting. Follow [AccountMenu](../src/components/header/AccountMenu.tsx) when that is necessary. Depend on the active locale, handle load errors, ignore late responses after effect cleanup and render the loaded text only while its locale matches the route.

### Content outside UI dictionaries

| Content | Storage and display |
| --- | --- |
| Local catalog | [universities.ts](../src/data/universities.ts) stores translated names, university facts and faculty `tabLabel` values as `{ en, bs }`. Read the field with `[locale]`. Translate descriptive tab labels and keep abbreviations such as ETF identical. |
| Program details | Store verified total credits once in `FacultyProgram.ects` across languages. `FacultyProgram.details` is an optional `Partial<Record<Locale, ProgramDetails>>`. [resolveProgram](../src/data/programs.ts) selects `details?.[locale]`. Use `programDetail.unavailable` for missing facts and `programDetail.pending` for missing pros or cons. Include `verifiedInsight` only with its text, source and URL. |
| Quiz questions | [questions.json](../content/quiz/questions.json) stores each question's `text.bs` and `text.en` together. Keep IDs and scoring data stable. |
| User submissions | Preserve profile text, posts and replies as entered. The bilingual forum examples in the local catalog are authored demo data. |
| Language preference | Profile settings save `User.locale` via `PATCH /api/users/me/settings/profile`. The language switcher manages `kd_locale` separately. |

## Part 3 · Catalog integration

The [comparison model](../src/data/comparison.ts) identifies an offering by university slug, faculty ID and program slug. The program detail link passes these IDs once through router state. General visits start empty. Selections last only while the comparison page is open. Only known, unequal values receive a difference label. Comparison shares the study fact order, pros and cons and missing-data messages with program detail.

The university directory and detail pages now render published records from the public catalog API (`feat/uni-full-api`, locally verified; staging verification pending), while homepage curated links, `/compare`, and local fallback program pages still reference the four local university records. [Import scripts](../../backend/prisma/catalog/README.md) contain data for 40 faculties, 232 programs and 707 offerings. These counts describe the input files and do not establish staging or production database contents. Older [catalog list and comparison queries](../../backend/ai/blueprint.md#localization) still select Bosnian; the newer university directory, university detail, autocomplete, and dashboard bookmark APIs support `bs` and `en`. The [bilingual autocomplete plan](../../backend/ai/kudadalje-agent-docs/progress/feat/catalog-search-plan/catalog-search-plan.md), full program directory, comparison API integration, DB-only program detail fallback, and shared API types remain open.

## Part 4 · Users, authentication and access control

The [shared authentication provider](UniversalAuthentication.md) checks `GET /api/auth/me` in the browser. Use `useAuth()` for identity and session status. Private dashboard and settings requests use TanStack Query. Guests opening these pages are directed to localized Login.

Registration requires a locale, terms acceptance and one of two public roles (`user` or `student`). It creates no session. When verification is required, signup opens a [verification dialog](../src/components/auth/SignupVerificationModal.tsx) over the form with resend and Login actions. The link in the email opens the localized verification page, which confirms success with a green check mark. Otherwise signup opens Login. Login sets HTTP-only cookies for the Redis-backed session. Logout revokes it. See the [API reference](../../backend/ai/blueprint.md#authentication-and-access-control) for the routes and role boundaries.

The [account handoff](Dashboard.md) lists supported actions. Changing an existing email address still needs a frontend confirmation route. The [server role matrix](../../backend/src/lib/permissions.ts) allows all authenticated roles to ask and answer forum questions. Only `moderator` and `admin` can moderate. Author labels link to visibility-aware profiles. Enforce writes and owner-only dashboard access on the server. The [staff panel proposal](FrontendPriorityQueue.md#phase-4--administration-and-content-management) includes a future Super Admin role outside the current API.

**Cookies.** The legal reading layout suppresses the automatic notice without saving a choice. Manual settings remain available. With no choice, the notice returns on ordinary pages. Theme and cookie preferences use `localStorage`. The language switcher stores the browser preference in `kd_locale`. If optional cookies are introduced, let users accept, decline and change that choice before those cookies are set.

## Remaining integration and verification

1. Verify registration and real email delivery on staging, including the email-change confirmation page at `/settings/account/verify-email`.
2. Complete staging Cloudflare edge caching, single-file purge, and Fastify `trustProxy` verification per the [edge runbook](../../backend/ai/kudadalje-agent-docs/progress/feat/universities-ssr-plan/edge-runbook.md); connect `/compare`, full `/programs`, and persistent bookmarks.
3. Connect quiz saving and verify forum availability on staging. Survey submission, catalog Q&A and staff tools remain planned. Check the student journey at 360px and desktop widths in both languages with keyboard and screen-reader navigation.
