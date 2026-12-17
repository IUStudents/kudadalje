# KudaDalje.info — MVP blueprint

KudaDalje helps high school students choose a program at a Sarajevo university. The catalog covers UNSA, IUS, SSST and International Burch University (IBU).

## Architecture

TanStack Start renders the React frontend with SSR. TanStack Router maps files to URLs and Tailwind CSS v4 provides the theme. The router supplies a TanStack Query client for future API integration. The backend area contains plans for Fastify and PostgreSQL. Shared API contracts and live catalog endpoints are future work.

| Location (repository root) | Contents |
| --- | --- |
| `frontend/src/routes/` | File routes and the root HTML document |
| `frontend/src/components/`, `frontend/src/layouts/` | Page components, shared UI and layouts |
| `frontend/src/styles/global.css` | Theme tokens including display and body fonts |
| `frontend/src/data/` | Navigation, homepage content and the local university catalog with sample forum threads |
| `frontend/content/i18n/` | English and Bosnian dictionaries |
| `frontend/content/quiz/`, `frontend/src/lib/quiz/` | Quiz questions, sample programs and scoring logic |

## Current frontend

| Public route | Behavior in this checkout |
| --- | --- |
| `/` | Hero, Popular Programs, the scrolling university logo and acronym strip (`UniversityStrip`), How It Works and Beta Feedback |
| `/about` | About page |
| `/universities`, `/universities/$uni` | Filterable four-university directory and detail pages with linkable faculties, program anchors, demo bookmarks and forum links to public profiles |
| `/programs`, `/programs/$program` | Coming-soon page and a detail stub that displays the program parameter |
| `/quiz` | Browser-based interest questionnaire with ranked sample programs, sharing and separate tab-local progress for guests and each demo account |
| `/contact` | Validates the fields and opens an email draft |
| `/login`, `/signup` | Local form validation and four roles. Login opens a sample account for this tab. |
| `/dashboard` | My profile, public preview, editing shortcut, posts, replies and bookmarks. High school students also see saved quiz results. Guests see a Login prompt. |
| `/profile/$username` | Public profile or restricted state based on demo visibility. Unknown usernames return 404. |
| `/settings` | Profile, Account, Security and Notifications. Local JSON export and simulated account actions. Password and two-factor setup are previews. |
| `/survey` | Local preview of the beta feedback form |

Page components compose the header and footer explicitly. Use the [homepage](../src/routes/%7B-$locale%7D/index.tsx) as a layout reference and the [university handoff](Universities.md) for directory and detail behavior.

For signed-in navigation, public profiles, the dashboard and settings, read the [dashboard handoff](Dashboard.md). It links the Penpot boards and records where the current UI takes precedence. Follow the [university selector](../src/components/universities/UniversityDetail.tsx) for both account pages, with a dropdown below 1024px and tabs from 1024px.

The current default locale is English. Keep both dictionaries in sync. The root document applies the saved theme before first paint, falling back to the system preference. Dark colors are defined under `:root.dark`.

### MVP targets

A language switcher and Bosnian default remain product targets. The following table includes planned pages and extensions to existing screens.

| Page | First version |
| --- | --- |
| `/` | Campus hero, university/program search, popular fields, how it works and a quiz entry point. |
| `/universities`, `/universities/$uni` | Public/private filter, location, accreditation, faculties/programs and the university’s forum threads. |
| `/programs`, `/programs/$program` | Program directory and detail with tuition, duration, teaching language, entrance exam, pros/cons and “What nobody tells you!” where the team has sourced content. |
| `/compare` | Compare programs side by side on desktop. On mobile, keep the two-program selector and category tabs and stack values vertically. |
| `/quiz` | A single questionnaire about interests, subjects, budget and goals. Rank programs using simple answer weights. Show the university and a short reason beside each match. Guests can see results immediately. |
| `/login`, `/signup` | Sign in, choose a public role. |
| `/dashboard` | My profile with owner-only Posts, Replies and Bookmarks. High school students also see their latest quiz results. |
| `/settings` | Profile, Account, Security and Notifications preferences. |
| `/survey` | Short anonymous survey for high school students. Ask how easy it was to find a program and how useful the site was (1–5 each). Add optional “What did you like?” and “What didn’t you like?” fields. |

**Forums.** A question starts a thread under its university. Show the author’s display name and role beside each question or answer. One list of replies per question is sufficient for the first release.

**Accessibility.** Design from 360px with touch targets of at least 44 × 44px. Offer selectable palettes for red–green and blue–yellow color vision differences alongside light/dark themes. Use text or icons as well as color for errors, selected items and comparison differences. Give forms visible labels, use semantic headings and landmarks, and announce quiz results and new chat replies. Test the quiz and forum with keyboard navigation and a screen reader in BS and EN.

**AI chat.** A small Q&A panel answers catalog and navigation questions in the chosen language. Fastify sends the question and relevant catalog entries to the model. Link to the relevant detail page and say when the catalog lacks the answer. Keep the API key on the backend and chat history in the open session only.

## Part 3 · Database placeholder

The catalog will use PostgreSQL via the backend API. The overview uses four local Penpot records. Shared API types are planned. The quiz program sample belongs to the quiz.

## Part 4 · Users, authentication and access control

The planned Fastify API hashes passwords with Argon2 or bcrypt. Use `@fastify/session` for user login session tracking. Enable `Secure` over HTTPS. Under `/api/v1/auth`:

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

**Cookies.** Remember display and language choices locally. If optional cookies are introduced, let users accept, decline and change that choice before those cookies are set.

## Build order

1. Finish and test the shared layout and core pages against the UI design using sample content.
2. Review the external database draft, then connect the catalog, comparison, accounts and dashboard.
3. Connect the quiz to catalog data and deliver university forums, feedback survey and basic chatbot. Check the complete student journey at 360px, in both languages and with accessibility preferences enabled.
