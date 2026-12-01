# KudaDalje — Agent & Team Source of Truth

## 1. Non-Negotiable System Rules (Read First)
- **TypeScript Strict (`*.ts` / `*.tsx`):** Use TypeScript across both `frontend/` and `backend/`. Share all API request/response interfaces in `shared/types.ts` and avoid `any`.
- **Local Git Control:** NEVER run `git commit` or `git push` automatically unless explicitly asked; the human developer reviews diffs and commits under their own GitHub identity.
- **Core Product Focus:** The mandatory core is **Sarajevo Universities & Programs Catalog, Side-by-Side Program Comparison, User Accounts, and the Recommendation Quiz**.
- **Strict Modularity Rule:** Do NOT build or wire any optional PDF module in `frontend/src/config/modules.ts` unless its flag is explicitly changed from `'hidden'` to `'mock'` or `'live'`.
- **Stack:** Astro + React Islands (`.tsx`) + Tailwind v4 + TypeScript (`frontend/`), Fastify + TypeScript (`backend/`), PostgreSQL (`backend/src/db/`), Docker + Caddy.
- **Mobile-First (`360px`):** Every UI component must render cleanly at `360px` width with `44x44px` minimum tap targets. Stack comparison views vertically on mobile.
- **Bilingual (`bs` / `en`):** NEVER hardcode user-facing strings in `.astro` or `.tsx` files. Add keys to both `content/i18n/bs.json` and `content/i18n/en.json`.
- **Before Finishing Any Task:** Run `tsc --noEmit` and build checks, then update ONLY your assigned row in Section 4 + add a 1-line entry in Section 5.

## 2. Core Architecture & Locked Contracts
- **Routing:** Caddy routes `/` -> Astro (`:4321`) and `/api/v1/*` -> Fastify (`:3000`).
- **Auth:** `@fastify/jwt` stored in an `HttpOnly`, `SameSite=Lax` cookie (`kudadalje_session`). Roles: `high_school_student`, `uni_student`, `alumni`, `admin`.
- **Database:** Custom PostgreSQL schema in `backend/src/db/` + idempotent seed script `npx tsx src/db/seed.ts`.
- **Shared Types:** All data shapes live in `shared/types.ts` and are imported by both `frontend/` and `backend/`.

## 3. Optional Module Flags (`frontend/src/config/modules.ts`)
*Pick only 2–3 modules later based on remaining time. Keep `'hidden'` until activated:*
- `studentQA`: `'hidden'`
- `archetypeCard`: `'hidden'`
- `schoolSurvey`: `'hidden'`
- `parentReport`: `'hidden'`
- `microShifts`: `'hidden'`
- `careerCompass`: `'hidden'`
- `partnerMeet`: `'hidden'`

## 4. Team Ownership & Live Status (Edit Only Your Row)
| Owner | Domain | Current Branch | Status | Next Up |
| :--- | :--- | :--- | :--- | :--- |
| **Dev 1 (Frontend/UX)** | Astro pages, Tailwind tokens, Comparison UI, Quiz Island | `feat/ui-skeleton` | Built `frontend/` light header (Figma 90:1056, 64px fixed, 1440px cap, 44px buttons); tsc + build pass | Universities, Programs & Compare pages |
| **Dev 2 (Backend/DB)** | Docker, Caddy, Custom PostgreSQL DB, Auth, Catalog & Quiz API | `feat/backend-core` | Designing custom PostgreSQL schema & Docker setup | Auth endpoints, Catalog & Quiz scoring API |
| **Dev 3 (Content/QA)** | `/content` JSONs (UNSA, IUS, SSST, programs), `bs.json`/`en.json` | `feat/content-seed` | Structuring Sarajevo universities & programs JSON | Tuition, entrance exams & i18n translations |

## 5. Recent Handoff Log (Keep Last 6 Entries Only)
- `[2026-12-01] [Arch]` Switched codebase standard to TypeScript (`.ts`/`.tsx`) and locked local-only Git commits.
- `[2026-12-01] [Dev 1]` Built `frontend/` light header per Figma 90:1056 with Q1-Q10 overrides (no account icon, no SVG downloads, fixed, 1440px cap, Roboto); `tsc --noEmit` and `astro build` pass, no Figma URLs in src/public/dist.