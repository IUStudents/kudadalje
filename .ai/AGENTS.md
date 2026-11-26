# KudaDalje — Agent & Team Source of Truth

## 1. Non-Negotiable System Rules (Read First)
- **Stack:** Astro + React Islands + Tailwind v4 (`frontend/`), Fastify + Node.js (`backend/`), PostgreSQL (`backend/src/db/`), Docker + Caddy.
- **No Unapproved Dependencies:** Do NOT add Redis, Authentik, Prisma, or heavy UI libraries without updating this file first.
- **Mobile-First (`360px`):** Every UI component must render cleanly at `360px` width with `44x44px` minimum tap targets. Use tap/grid selection instead of HTML5 drag-and-drop for mobile tasks.
- **Bilingual (`bs` / `en`):** NEVER hardcode user-facing strings in `.astro` or `.tsx` files. Add keys to both `content/i18n/bs.json` and `content/i18n/en.json`.
- **Theme Support:** Support Light Mode (default) and Dark Mode (`data-theme="dark"`) using CSS tokens in `frontend/src/styles/tokens.css`.
- **Before Finishing Any Task:** Run typecheck/build, `git pull --rebase`, and update ONLY your assigned row in Section 4 + add a 1-line entry in Section 5.

## 2. Architecture & Locked Contracts
- **Routing:** Caddy routes `/` -> Astro (`:4321`) and `/api/v1/*` -> Fastify (`:3000`).
- **Auth:** `@fastify/jwt` stored in an `HttpOnly`, `SameSite=Lax` cookie (`kudadalje_session`). Roles: `high_school_student`, `uni_student`, `admin`.
- **Database Schema:** Defined in `backend/src/db/schema.sql`. Seeded via `npm run seed` from `/content/*.json`.
- **Shared Types:** All API request/response shapes live in `shared/types.ts`. Both `frontend` and `backend` must import from here.

## 3. Active Module Flags (`frontend/src/config/modules.ts`)
- `onboarding`: `mock` (Switch to `live` once `/api/v1/onboarding` is merged)
- `archetypeCard`: `mock`
- `microShifts`: `mock`
- `careerCompass`: `mock`
- `studentQA`: `mock`
- `parentReport`: `hidden`
- `partnerMeet`: `hidden`

## 4. Team Ownership & Live Status (Edit Only Your Row)
| Owner | Domain | Current Branch | Status | Next Up |
| :--- | :--- | :--- | :--- | :--- |
| **Dev 1 (Frontend/UX)** | Astro pages, Tailwind tokens, React Islands, Compass SVG | `feat/ui-skeleton` | Setting up `BaseLayout` & `360px` tokens | Onboarding & Archetype Card UI |
| **Dev 2 (Backend/DB)** | Docker, Caddy, PostgreSQL schema, Fastify auth & APIs | `feat/backend-core` | Writing `schema.sql` & auth endpoints | Shift grading & Compass API |
| **Dev 3 (Content/QA)** | `/content` JSONs (careers, faculties, shifts), i18n, school survey | `feat/content-seed` | Drafting `architect.json` & `bs.json` | Sarajevo faculties & student Q&As |

## 5. Recent Handoff Log (Keep Last 6 Entries Only)
- `[2026-11-26] [Init]` Repo initialized with `AGENTS.md` architecture blueprint.