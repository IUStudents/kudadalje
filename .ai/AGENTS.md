# KudaDalje — Agent & Team Source of Truth

## 1. Non-Negotiable System Rules (Read First)
- **JavaScript ONLY (NO TypeScript):** Write pure ES Modules using `.js` and `.jsx` extensions ONLY. NEVER create `.ts` or `.tsx` files, `tsconfig.json`, or install `typescript` / `@types/*`. Use JSDoc comments (`/** @type {...} */`) in `shared/contracts.js` for object shapes.
- **Core Product Focus:** The mandatory core is **Sarajevo Universities & Programs Catalog, Side-by-Side Program Comparison, User Accounts, and the Recommendation Quiz**.
- **Strict Modularity Rule:** Do NOT build or wire any optional PDF module in `frontend/src/config/modules.js` unless its flag is explicitly changed from `'hidden'` to `'mock'` or `'live'`.
- **Stack:** Astro + React Islands (`.jsx`) + Tailwind v4 (`frontend/`), Fastify + Node.js ESM (`backend/`), PostgreSQL (`backend/src/db/`), Docker + Caddy.
- **Mobile-First (`360px`):** Every UI component must render cleanly at `360px` width with `44x44px` minimum tap targets. Stack comparison views vertically on mobile.
- **Bilingual (`bs` / `en`):** NEVER hardcode user-facing strings in `.astro` or `.jsx` files. Add keys to both `content/i18n/bs.json` and `content/i18n/en.json`.
- **Before Finishing Any Task:** Run build/lint checks, `git pull --rebase`, and update ONLY your assigned row in Section 4 + add a 1-line entry in Section 5.
- 
## 2. Core Architecture & Locked Contracts
- **Routing:** Caddy routes `/` -> Astro (`:4321`) and `/api/v1/*` -> Fastify (`:3000`).
- **Auth:** `@fastify/jwt` stored in an `HttpOnly`, `SameSite=Lax` cookie (`kudadalje_session`). Roles: `high_school_student`, `uni_student`, `alumni`, `eif`, `admin`.
- **Core Database Tables:** `users`, `profiles`, `universities`, `programs`, `quiz_results` (defined in `backend/src/db/schema.sql`, seeded via `npm run seed` from `/content/*.json`).
- **Shared Types:** All API request/response shapes live in `shared/types.js`. Both `frontend` and `backend` must import from here.

## 3. Optional Module Flags (`frontend/src/config/modules.ts`)
*Pick only 2–3 modules later based on remaining time. Keep `'hidden'` until activated:*
- `studentQA`: `'hidden'` (Pitaj studenta Q&A threads)
- `archetypeCard`: `'hidden'` (Shareable 9:16 persona card)
- `microShifts`: `'hidden'` (15-min job micro-simulations)
- `careerCompass`: `'hidden'` (2D Enjoyment vs. Skill scatter chart)
- `parentReport`: `'hidden'` (Read-only `/izvjestaj/:shareToken` link)
- `schoolSurvey`: `'hidden'` (Anonymous `/anketa` validation form)
- `aiAdvisor`: `'hidden'` (DB-grounded LLM advisor)

## 4. Team Ownership & Live Status (Edit Only Your Row)
| Owner | Domain | Current Branch | Status | Next Up |
| :--- | :--- | :--- | :--- | :--- |
| **Dev 1 (Frontend/UX)** | Astro pages, Tailwind tokens, Comparison UI, Quiz Island | `feat/ui-skeleton` | Finalizing Figma -> `tokens.css` & `BaseLayout` (`360px`) | Universities, Programs & Compare pages |
| **Dev 2 (Backend/DB)** | Docker, Caddy, PostgreSQL schema, Auth, Catalog & Quiz API | `feat/backend-core` | Setting up Docker Compose & core `schema.sql` | Auth endpoints, Catalog & Quiz scoring API |
| **Dev 3 (Content/QA)** | `/content` JSONs (UNSA, IUS, SSST, programs), `bs.json`/`en.json` | `feat/content-seed` | Structuring Sarajevo universities & programs JSON | Tuition, entrance exams & i18n translations |

## 5. Recent Handoff Log (Keep Last 6 Entries Only)
- `[2026-11-28] [Arch]` Aligned `AGENTS.md` with core catalog + comparison + quiz skeleton; locked all PDF features as `'hidden'` optional modules.