# KudaDalje.info — MVP blueprint

KudaDalje helps high school students choose a program at a Sarajevo university. The catalog covers UNSA, IUS, SSST and International Burch University (IBU).

## Architecture

TanStack Start renders the React frontend with SSR. TanStack Router maps files to URLs and Tailwind CSS v4 provides the theme. Each SSR request gets a separate router and TanStack Query client. The frontend uses local catalog data while the Fastify catalog lacks a complete program detail endpoint.

| Location (repository root) | Contents |
| --- | --- |
| `frontend/src/routes/` | File routes and the root HTML document |
| `frontend/src/components/`, `frontend/src/layouts/` | Page components, shared UI and layouts |
| `frontend/src/styles/global.css` | Theme tokens including display and body fonts |
| `frontend/src/data/` | Navigation, homepage content and the local university catalog with sample forum threads |
| `frontend/content/locale/` | Shared and feature-specific UI dictionaries grouped by locale and namespace |
| `frontend/content/quiz/`, `frontend/src/lib/quiz/` | Quiz questions, sample programs and scoring logic |

## Current frontend

| Public route | Behavior in this checkout |
| --- | --- |
| `/` | Hero, six curated program links from the local catalog, the scrolling university logo and acronym strip (`UniversityStrip`), How It Works and Beta Feedback |
| `/about` | About page |
| `/universities`, `/universities/$uni` | Filterable four-university directory and detail pages with a [responsive campus overview](UniversityDetailLayout.md), linkable faculties, program anchors, demo bookmarks, [tab-local forum questions](ForumQuestions.md) and forum links to public profiles |
| `/programs` | Coming-soon directory |
| `/programs/$uni/$faculty/$program` | Localized program, institution, admission facts, advantages, disadvantages, bookmark and return link to the exact faculty card |
| `/programs/$program` | Legacy link. Unique slugs redirect to detail, ambiguous slugs to universities and legacy category links to the directory. Unknown slugs return 404. |
| `/compare` | [Compare two local offerings](Compare.md) with cascading selectors. Desktop shows side-by-side results. Mobile and tablet use collapsible cards and category tabs. |
| `/quiz` | Browser-based interest questionnaire with ranked sample programs, [text sharing and PDF/PNG downloads](QuizResultsExport.md) and separate tab-local progress for guests and each demo account |
| `/privacy` | [Privacy Policy](LegalPages.md#task-7--privacy-policy) for the demo with 13 sections, stable section IDs and manual Cookie Settings |
| `/terms` | [Terms of Use](LegalPages.md#task-8--terms-of-use) for the demo with 15 sections and the shared responsive contents navigation |
| `/contact` | Validates the fields and opens an email draft |
| `/login`, `/signup`, `/signup/verification` | Login uses the API session and redirects signed-in visitors to My profile. Signup registers through the API and can lead to email verification. |
| `/dashboard` | My profile and saved quiz summaries from `/api/users/me`. Guests go to the localized Login page. Posts, Replies and Bookmarks await their API integration. |
| `/profile/$username` | Public profile or restricted state based on demo visibility. Unknown usernames return 404. |
| `/settings` | Profile, Account, Security and Notifications. Local JSON export and simulated account actions. Password and two-factor setup are previews. |
| `/survey` | Local preview of the beta feedback form |

Page components compose the header and footer explicitly. The homepage passes `showSearch={false}` in both languages. Its header, menu and footer logos scroll back to the hero without changing browser history. Reduced motion skips the animation. Elsewhere the logos link to the localized homepage. Use the [homepage](../src/routes/%7B-$locale%7D/index.tsx) as a layout reference and the [university handoff](Universities.md) for directory and detail behavior.

From 1024px, the [header search](../src/components/header/HeaderSearch.tsx) expands left toward the quiz link and focuses the shared homepage [search pill](../src/components/ui/SearchPill.tsx). The field uses the shorter localized search label in narrow spaces. Clear or Escape empties the query. Escape on an empty header field closes it and restores focus to the trigger. Clicking outside, leaving with the keyboard, navigating or shrinking below desktop width dismisses the header search and discards its draft. Both search fields support typing and clearing only. Enter leaves the page unchanged.

For signed-in navigation, public profiles, the dashboard and settings, read the [dashboard handoff](Dashboard.md). It links the Penpot boards and records where the current UI takes precedence. Follow the [university selector](../src/components/universities/FacultyPrograms.tsx) for both account pages, with a dropdown below 1024px and tabs from 1024px.

The routes above use Bosnian by default. Prefix them with `/en` for English. See [Localization](#localization) for routing and text storage. The root document applies the saved theme before first paint, falling back to the system preference. Dark colors are defined under `:root.dark`.

The [campus map](GoogleMapsIntegration.md) reads a separate reviewed site inventory. With no verified entrance, the panel stays static for all four universities. Approved sites can offer directions without the SDK. Embedding defaults off and requires explicit activation. Campus choices are local to the mounted university and do not change URLs, account data or cookie preferences.

### MVP targets

The following table includes planned pages and extensions to existing screens.

| Page | First version |
| --- | --- |
| `/` | Campus hero, university/program search, popular fields, how it works and a quiz entry point. |
| `/universities`, `/universities/$uni` | Public/private filter, location, accreditation, faculties/programs and the university’s forum threads. |
| `/programs`, `/programs/$uni/$faculty/$program` | Program directory and detail with tuition, duration, teaching language, entrance exam, pros/cons and “What nobody tells you!” where the team has sourced content. |
| `/compare` | Compare programs side by side on desktop. On mobile, keep the two-program selector and category tabs and stack values vertically. |
| `/quiz` | A single questionnaire about interests, subjects, budget and goals. Rank programs using simple answer weights. Show the university and a short reason beside each match. Guests can see results immediately. |
| `/login`, `/signup` | Sign in, choose a public role. |
| `/dashboard` | My profile with owner-only Posts, Replies and Bookmarks. High school students also see their latest quiz results. |
| `/settings` | Profile, Account, Security and Notifications preferences. |
| `/survey` | Short anonymous survey for high school students. Ask how easy it was to find a program and how useful the site was (1–5 each). Add optional “What did you like?” and “What didn’t you like?” fields. |

**Forums.** A question starts a thread under its university. The demo accepts a title and optional details, stores them with the author’s account and includes them in Posts and account export. Users of the same tab can read these questions. Authors can [edit or delete their own submissions](Step12.5.md) from the forum and Posts. Future exports reflect the latest saved questions. Replies are examples. Show the author’s display name and role beside each question or answer. One list of replies per question is sufficient for the first release.

**Accessibility.** Design from 360px with touch targets of at least 44 × 44px. Offer selectable palettes for red–green and blue–yellow color vision differences alongside light/dark themes. Use text or icons as well as color for errors, selected items and comparison differences. Give forms visible labels, use semantic headings and landmarks, and announce quiz results and new chat replies. Test the quiz and forum with keyboard navigation and a screen reader in BS and EN.

**AI chat.** A small Q&A panel answers catalog and navigation questions in the chosen language. Fastify sends the question and relevant catalog entries to the model. Link to the relevant detail page and say when the catalog lacks the answer. Keep the API key on the backend and chat history in the open session only.

## Localization

### Route locale and navigation

The [header language switcher](../src/components/header/LanguageSwitch.tsx) shows the destination language beside the theme button on desktop and mobile. **EN** adds the English prefix and **BS** removes it. The URL alone determines the interface language, including after refresh and browser history navigation. Switching keeps the current page, query parameters, anchor and scroll position. Email verification tokens are omitted. The switcher leaves account preferences and the theme unchanged.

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
| `quiz.json` | Quiz controls, preferences, results, sharing, exports, explanations and sample program names |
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
| Quiz questions | [questions.json](../content/quiz/questions.json) stores each question's `text.bs` and `text.en` together. Keep IDs and scoring data stable. [programs.sample.json](../content/quiz/programs.sample.json) holds the separate quiz sample. |
| User submissions | Preserve profile text, posts and replies as entered. The bilingual forum examples in the local catalog are authored demo data. |
| Language preference | The demo account's `language` is saved with the tab's account data in `sessionStorage` when available. Changing it leaves the active URL and interface language unchanged. |

## Part 3 · Catalog integration

The [comparison model](../src/data/comparison.ts) identifies an offering by university slug, faculty ID and program slug. The program detail link passes these IDs once through router state. General visits start empty. Selections last only while the comparison page is open. Only known, unequal values receive a difference label. Comparison shares the study fact order, pros and cons and missing-data messages with program detail.

The frontend still uses four local university records. The [backend catalog](../../backend/ai/blueprint.md#localization) stores translations in PostgreSQL and currently selects Bosnian in catalog and comparison queries. Connecting the frontend catalog and sharing API types remain planned.

## Part 4 · Users, authentication and access control

The planned Fastify API hashes passwords with Argon2 or bcrypt. Use `@fastify/session` for user login session tracking. Enable `Secure` over HTTPS. Under `/api/auth`:

| Endpoint | Behaviour |
| --- | --- |
| `POST /register` | Create the user and empty profile together, then set the session cookie. Accept only the four public roles. |
| `POST /login` | Verify credentials and set the session. |
| `POST /logout` | Clear the session from backend. |
| `GET /me` | Return the signed-in user, role, profile and saved quiz state. |

| Role | Access |
| --- | --- |
| Guest | Browse, compare, take the quiz, submit anonymous feedback and read forums. |
| High school student | Save quiz results, bookmark programs and post questions. |
| University student, alumni, EIF (expert in field) | Same member features, plus answer questions. Roles are self-declared until the team chooses a verification method. |
| Admin | Manage catalog entries, add new universities, programs and features, moderate university forums and review survey summaries. |
| Super Admin | Assign/Delete admin access internally. |

Enforce permissions on the server for every forum write and restrict private dashboard data to its owner. Only admins/super admin can moderate. Verification and document uploads are deferred.

**Cookies.** The legal reading layout suppresses the automatic notice without saving a choice. Manual settings remain available. With no choice, the notice returns on ordinary pages. Theme and cookie preferences use `localStorage`. The URL determines the interface language. If optional cookies are introduced, let users accept, decline and change that choice before those cookies are set.

## Build order

1. Finish and test the shared layout and core pages against the UI design using sample content.
2. Review the external database draft, then connect the catalog, comparison, accounts and dashboard.
3. Connect the quiz to catalog data and deliver university forums, feedback survey and basic chatbot. Check the complete student journey at 360px, in both languages and with accessibility preferences enabled.
