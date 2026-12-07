# KudaDalje.info — MVP blueprint

KudaDalje helps a high school student answer one question: “Which program at which Sarajevo university fits me?” The team has an idea and has started designing the UI. This document describes the first build. The database and ERD are drafts for review.

## Part 1 · Architecture and scope

Use React and TypeScript for the frontend. **TanStack Start** handles everything, URLs, page layouts and navigation. **TanStack Query** loads and refreshes data from Fastify. Keep Tailwind CSS v4. Caddy sends `/api/v1/*` to Fastify and other requests to the frontend, with a frontend fallback for direct page links.

| Location | Responsibility |
| --- | --- |
| `src/` | Routes, shared layout, UI components and `styles/global.css` |
| `shared/types.ts` | Typed requests and responses shared by the frontend and API |
| `content/` | BS/EN dictionaries, university and program content, quiz questions and scoring rules |

Cover four universities: UNSA, IUS, SSST and International Burch University (IBU). Each has one catalog page with its own forum.

## Part 2 · Frontend skeleton

### Current frontend

The homepage and About page are implemented. Universities (`/universities`), Programs (`/programs`), Contact Us (`/contact`), Quiz (`/quiz`), Login (`/login`) and Register (`/signup`) each have a localized coming-soon page with a Home link. Register currently uses `/signup`. The catalog and account URLs in the MVP table below describe planned work.

The shared header and footer appear on all eight routes. The mobile menu includes all seven destinations. On desktop and mobile, Explore ends with About and Contact Us. The app currently uses English by default and has both EN and BS dictionaries. The saved theme takes precedence over the system preference and dark mode uses the `dark` class on the document element. [Navigation and About implementation](Homepage_FAQ_Explained.md#5-shared-layout-and-routes)

### MVP targets

Use the existing homepage, navigation, account screens and design tokens as the starting point. Keep the shared header and footer, language switcher and default light theme. Apply dark mode through `data-theme="dark"`. Put UI strings, including form errors and accessible names, in `content/i18n/bs.json` and `en.json`. Bosnian is the default.

| Page | First version |
| --- | --- |
| `/` | Campus hero, university/program search, popular fields, how it works and a quiz entry point. |
| `/university`, `/university/$uni_slug` | Public/private filter, location, accreditation, faculties/programs and the university’s forum threads. |
| `/university/$uni_slug/$program_slug` | Program directory and detail with tuition, duration, teaching language, entrance exam, pros/cons and “What nobody tells you!” where the team has sourced content. |
| `/compare` | Compare programs side by side on desktop. On mobile, keep the two-program selector and category tabs and stack values vertically. |
| `/quiz` | A single questionnaire about interests, subjects, budget and goals. Rank programs using simple answer weights. Show the university and a short reason beside each match. Guests can see results immediately. |
| `/login`, `/register` | Sign in, choose a public role. |
| `/dashboard` | Signed-in landing page with bookmarked programs, saved quiz results and a link to the profile. |
| `/settings` | User changeable settings page. |
| `/survey` | Short anonymous survey for high school students. Ask how easy it was to find a program and how useful the site was (1–5 each). Add optional “What did you like?” and “What didn’t you like?” fields. |

**Forums.** A question starts a thread under its university. Show the author’s display name and role beside each question or answer. One list of replies per question is sufficient for the first release.

**Accessibility.** Design from 360px with touch targets of at least 44 × 44px. Offer selectable palettes for red–green and blue–yellow color vision differences alongside light/dark themes. Use text or icons as well as color for errors, selected items and comparison differences. Give forms visible labels, use semantic headings and landmarks, and announce quiz results and new chat replies. Test the quiz and forum with keyboard navigation and a screen reader in BS and EN.

**AI chat.** A small Q&A panel answers catalog and navigation questions in the chosen language. Fastify sends the question and relevant catalog entries to the model. Link to the relevant detail page and say when the catalog lacks the answer. Keep the API key on the backend and chat history in the open session only.

## Part 3 · Database placeholder

PostgreSQL design is maintained separately in backend. Make placeholders for all universities and programs where data will be dynamically loaded from database.

## Part 4 · Users, authentication and access control

Fastify hashes passwords with Argon2 or bcrypt. Use `@fastify/session` for user login session tracking. Enable `Secure` over HTTPS. Under `/api/v1/auth`:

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
3. Deliver the quiz, university forums, feedback survey and basic chatbot. Check the complete student journey at 360px, in both languages and with accessibility preferences enabled.
