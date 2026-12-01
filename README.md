# KudaDalje — Technical Architecture & Execution Blueprint

This document defines the engineering skeleton for **KudaDalje.info** using **TypeScript (`.ts` / `.tsx`)** across both frontend and backend. It establishes a rock-solid **Core Product** (University & Program Directory, Side-by-Side Program Comparison, University/Program Recommendation Quiz, and Role-Based User Accounts) while isolating all exploratory features from the concept PDF into **Optional Plug-and-Play Modules**. Your team will complete the Core Product first, then activate only **2–3 optional modules** based on remaining time before the deadline.

## PART 0: Opencode Figma MCP

```
nano opencode.json
```
```
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "figma": {
      "type": "remote",
      "url": "https://mcp.figma.com/mcp",
      "enabled": true,
      "oauth": {}
    }
  }
}
```
## Part 1: System Topology & Repository Structure

### 1.1 High-Level Request Flow

* **Reverse Proxy (`Caddy`):** Terminates HTTPS and routes `/` to the Astro frontend container and `/api/*` to the Fastify backend container.

* **Frontend (`Astro + React Islands (.tsx) + Tailwind v4`):** Renders fast, mobile-first (`360px` baseline) pages with near-zero JavaScript on initial load, mounting isolated React `.tsx` islands only where user interaction is required.

* **Backend (`Fastify + Node.js TypeScript`):** Exposes a versioned REST API (`/api/v1/*`), manages session/JWT authentication, serves core catalog/quiz endpoints, and mounts optional module plugins only when enabled.

* **Database (`PostgreSQL`):** Single relational database storing users, universities, study programs, quiz weights, and tables for whichever optional modules are activated.

### 1.2 Monorepo Directory Layout

```
kudadalje/
├── docker-compose.yml          # Orchestrates caddy, frontend, backend, and postgres
├── Caddyfile                   # Reverse proxy routing (/ -> frontend, /api -> backend)
├── AGENTS.md                   # Shared local agent & team rules + live status board
├── CLAUDE.md                   # Symlink to AGENTS.md (ln -s AGENTS.md CLAUDE.md)
├── ARCHITECTURE.md             # 1-page flow diagram & API contract summary for team Q&A
│
├── shared/                     # Shared TypeScript contracts & constants
│   └── types.ts                # Interfaces for User, University, Program, Quiz & Modules
│
├── content/                    # Version-controlled static domain data (Part 6)
│   ├── i18n/
│   │   ├── bs.json             # Bosnian UI dictionary (primary)
│   │   └── en.json             # English UI dictionary (demo/international)
│   ├── universities/           # Sarajevo universities (UNSA, IUS, SSST, Burch, etc.)
│   ├── programs/               # Study programs, tuition, entrance exams, pros & cons
│   ├── quiz/                   # Recommendation quiz questions & scoring weights
│   └── optional/               # Optional content (e.g., shift JSONs, seeded Q&As)
│
├── frontend/                   # Astro + React (.tsx) + Tailwind v4 + TypeScript
│   ├── tsconfig.json
│   └── src/
│       ├── config/
│       │   └── modules.ts      # Feature flags (all PDF extras default to 'hidden')
│       ├── styles/
│       │   └── tokens.css      # Figma color/spacing variables (Light & Dark themes)
│       ├── layouts/
│       │   └── BaseLayout.astro# Mobile-first shell, navbar, theme & language switchers
│       ├── pages/              # Core Astro routes + optional module route shells
│       ├── components/ui/      # Static UI primitives matching Figma design system
│       └── islands/
│           ├── core/           # QuizIsland.tsx, ProgramCompareIsland.tsx, ThemeToggle.tsx
│           └── optional/       # Isolated .tsx islands for optional PDF features
│
└── backend/                    # Fastify REST API (TypeScript)
    ├── tsconfig.json
    └── src/
        ├── server.ts           # Fastify bootstrap, CORS, cookie/JWT plugins
        ├── db/
        │   ├── schema.sql      # PostgreSQL table definitions & indexes
        │   └── seed.ts         # Idempotent script loading /content into PostgreSQL
        ├── middleware/
        │   └── auth.ts         # Role guards (public, high_school, uni_student, alumni, admin)
        └── modules/
            ├── core/           # ALWAYS ACTIVE: auth, universities, programs, compare, quiz
            └── optional/       # PLUG-AND-PLAY: shifts, compass, archetype, qa, survey


```

## Part 2: Core Frontend Skeleton (UI Translation & Localization)

Build the core screens shown in your Figma design first, ensuring full responsiveness and bilingual support before adding any optional features.

### Step 2.1 — Extract Figma Design Tokens & Theme System

1. Map your Figma palette (Warm Cream `#FAF7F2`, Deep Burgundy `#4A1D24`, Olive Green, Warm Amber, and Dark Mode surface tokens) into `frontend/src/styles/tokens.css` using Tailwind v4 `@theme`.

2. Implement **Light Mode** as the default theme and **Dark Mode** via a `data-theme="dark"` attribute on `<html>`, persisted in `localStorage`.

3. Enforce a **`360px` minimum viewport** across all pages: stack comparison views vertically on mobile (`grid-cols-1 md:grid-cols-2`) and keep all interactive controls at least `44×44px`.

### Step 2.2 — Build Core Page Shells (MVP Priority)

Create these core routes in `frontend/src/pages/` first so the main product works end-to-end:

* `/` — **Homepage:** Hero section (*"Where to study in Sarajevo, compared clearly"*), quick program/university search, popular fields grid, *How it works* 3-step section, and CTA to the Recommendation Quiz.

* `/universities` & `/universities/[slug]` — **University Overview:** Public vs. Private filter, campus location, accreditation, and list of faculties/programs.

* `/programs` & `/programs/[slug]` — **Program Overview:** Tuition (budget vs. self-financing), duration (`3+2` / `4+1`), language (`BS`/`EN`), entrance exam info, structured **Pros & Cons**, and *"What nobody tells you"* (*Šta ti niko ne kaže*).

* `/compare` — **Program Comparison Tool:** Side-by-side matrix on desktop (`1024px+`) and sticky 2-program selector with category tabs on mobile (`360px+`).

* `/quiz` — **University & Program Recommendation Quiz:** Core interactive matching quiz recommending the top Sarajevo universities and programs based on interests, subjects, budget, and career goals.

* `/login`, `/register`, `/profile` — **Account & Role Setup:** Role-based registration matching your Figma cards (*High School Student*, *University Student*, *Alumni*, *Admin/EIF*).

### Step 2.3 — Wire Bilingual Support (`bs.json` & `en.json`)

1. Store all UI copy in `/content/i18n/bs.json` and `/content/i18n/en.json`—never hardcode strings in `.astro` or `.tsx` components.

2. Add a `BS | EN` switcher in the header so you can test with local students in Bosnian and demo to your professor in English.

## Part 3: Database Skeleton (PostgreSQL)

Partition your database schema into **Core Skeleton Tables** (required for MVP launch) and **Optional Module Tables** (used only by the 2–3 optional modules you choose to enable).

### 3.1 Core Skeleton Tables (Always Required)

```
-- 1. Users & Roles (Matches Figma Role Registration)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    role VARCHAR(30) NOT NULL CHECK (role IN ('high_school_student', 'uni_student', 'alumni', 'admin')),
    verification_label VARCHAR(120), -- e.g., '3. godina ETF UNSA' or 'Alumni IUS'
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. User Preferences & Saved Quiz Results
CREATE TABLE profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    preferred_fields TEXT[] DEFAULT '{}',
    liked_subjects TEXT[] DEFAULT '{}',
    disliked_subjects TEXT[] DEFAULT '{}',
    budget_tier VARCHAR(40),         -- 'public_budget' | 'up_to_3000' | '3000_7000' | 'flexible'
    preferred_language VARCHAR(20),  -- 'bs' | 'en' | 'either'
    saved_program_ids UUID[] DEFAULT '{}',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Universities in Sarajevo
CREATE TABLE universities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(80) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    short_name VARCHAR(40) NOT NULL, -- e.g., 'UNSA', 'IUS', 'SSST', 'IBU'
    uni_type VARCHAR(20) NOT NULL CHECK (uni_type IN ('public', 'private')),
    city VARCHAR(80) NOT NULL DEFAULT 'Sarajevo',
    summary JSONB NOT NULL,          -- {"bs": "...", "en": "..."}
    website_url TEXT
);

-- 4. Study Programs (Core Comparison & Quiz Target)
CREATE TABLE programs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    university_id UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
    slug VARCHAR(100) UNIQUE NOT NULL,
    field_category VARCHAR(60) NOT NULL, -- 'it_engineering' | 'economics' | 'medicine' | 'architecture' | 'law'
    title JSONB NOT NULL,                -- {"bs": "Softversko inženjerstvo", "en": "Software Engineering"}
    degree_cycle VARCHAR(20) NOT NULL,   -- '3+2' or '4+1'
    instruction_lang VARCHAR(20) NOT NULL, -- 'bs' | 'en' | 'both'
    annual_tuition_bam INT NOT NULL,     -- 0 for budget/public tier, or exact BAM amount
    tuition_notes JSONB NOT NULL,
    entrance_exam JSONB NOT NULL,
    pros JSONB NOT NULL,                 -- {"bs": ["..."], "en": ["..."]}
    cons JSONB NOT NULL,                 -- {"bs": ["..."], "en": ["..."]}
    demand_badges TEXT[] DEFAULT '{}',   -- ['bih', 'eu', 'global']
    quiz_weights JSONB NOT NULL          -- Scoring vector for Recommendation Quiz
);

-- 5. Quiz Submissions (Tracks matched programs per user/session)
CREATE TABLE quiz_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    answers_json JSONB NOT NULL,
    recommended_program_ids UUID[] NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


```

### 3.2 Optional Module Tables (Used Only If Module Is Selected)

```
-- Optional Module 1 & 2: Micro-Simulations ("Probne smjene") & Career Compass
CREATE TABLE shift_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    shift_slug VARCHAR(80) NOT NULL,
    field_category VARCHAR(60) NOT NULL,
    performance_score NUMERIC(5,2) NOT NULL CHECK (performance_score BETWEEN 0 AND 100),
    enjoyment_rating INT NOT NULL CHECK (enjoyment_rating BETWEEN 1 AND 5),
    difficulty_rating INT NOT NULL CHECK (difficulty_rating BETWEEN 1 AND 5),
    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Optional Module 4: "Pitaj studenta" Q&A on Program Pages
CREATE TABLE program_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    program_id UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
    author_id UUID REFERENCES users(id) ON DELETE SET NULL,
    author_display_name VARCHAR(100) NOT NULL,
    question_text TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE program_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES program_questions(id) ON DELETE CASCADE,
    responder_id UUID REFERENCES users(id) ON DELETE SET NULL,
    responder_display_name VARCHAR(100) NOT NULL,
    responder_badge VARCHAR(120) NOT NULL,
    answer_text TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Optional Module 6: School Validation Survey (/anketa)
CREATE TABLE school_surveys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phase VARCHAR(10) NOT NULL CHECK (phase IN ('before', 'after')),
    certainty_score INT NOT NULL CHECK (certainty_score BETWEEN 1 AND 10),
    discovered_new_option BOOLEAN,
    feedback_text TEXT,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


```

## Part 4: Users, Authentication & Access Control

Keep authentication lightweight and self-contained inside Fastify so every teammate can explain the login and session flow during oral Q&A.

### 4.1 Auth Flow

* **Password Hashing:** `argon2` or `bcrypt`.

* **Session Token:** `@fastify/jwt` stored inside an `HttpOnly`, `SameSite=Lax` cookie (`kudadalje_session`).

* **Core Endpoints (`/api/v1/auth`):**

  * `POST /register` — Creates `users` row (with selected role) + empty `profiles` row, sets cookie.

  * `POST /login` — Verifies credentials, sets cookie.

  * `POST /logout` — Clears cookie.

  * `GET /me` — Returns current user, role, and saved profile/quiz state.

### 4.2 Role Permissions

| Role | Core Capabilities | Optional Module Capabilities | 
| ----- | ----- | ----- | 
| **Public (Guest)** | Browse universities & programs, compare programs side-by-side, take the Recommendation Quiz. | Read *Pitaj studenta* answers, view shared Parent Report link, submit anonymous `/anketa` survey. | 
| **`high_school_student`** | Save quiz results and bookmark programs in `/profile`. | Play micro-simulations, view Career Compass, download Archetype card, ask questions to students. | 
| **`uni_student` / `alumni`** | Same as student + display verified university/program badge. | Post verified answers on `/programs/[slug]` Q&A threads. | 
| **`admin` (EIF)** | Manage university/program entries and verify student/alumni badges. | View aggregated `/anketa` survey metrics. | 

## Part 5: Optional Plug-and-Play Modules (Pick 2–3 Based on Time Left)

All features from the concept PDF live behind feature flags in `frontend/src/config/modules.ts`. Keep every optional flag set to `'hidden'` until **Milestone 3 (Core Product)** is completely finished and tested. Then pick the **2 or 3 highest-impact modules** that fit your remaining schedule.

```
// frontend/src/config/modules.ts
export type ModuleMode = 'live' | 'mock' | 'hidden';

export const MODULES: Record<string, ModuleMode> = {
  // --- CORE PRODUCT (Always Active) ---
  programCatalog: 'live',
  programCompare: 'live',
  recommendationQuiz: 'live',

  // --- OPTIONAL PDF MODULES (Default 'hidden' — Pick 2–3 in Milestone 4) ---
  studentQA: 'hidden',        // Easiest win (~0.5 day): Q&A tab on /programs/[slug]
  archetypeCard: 'hidden',    // Fast win (~0.5 day): Shareable PNG result card after Quiz
  schoolSurvey: 'hidden',     // Fast win (~0.5 day): /anketa before/after form for demo proof
  parentReport: 'hidden',     // Fast win (~0.5 day): Read-only share URL for Quiz/Compass results
  microShifts: 'hidden',      // Medium effort (~1.5 days): 15-min JSON job tasks (2–4 shifts)
  careerCompass: 'hidden',    // Medium effort (~1 day): 2D Enjoyment vs. Skill SVG quadrant
  partnerMeet: 'hidden'       // Fast mock (~0.5 day): Modal booking confirmation
};


```

### Selection Guide for Your Final 2–3 Picks

| Optional Module | Estimated Effort | Demo & Grading Value | Dependencies | 
| ----- | ----- | ----- | ----- | 
| **1. Ask a Student (`studentQA`)** | **Low (4–6 hrs)** | High social value: real Sarajevo students answering questions directly on program pages. | Requires `uni_student` role + seeded Q&As. | 
| **2. Shareable Archetype Card (`archetypeCard`)** | **Low (4–6 hrs)** | High presentation appeal: attaches a downloadable `9:16` PNG personality/study card to your existing Quiz results. | Hooks directly into `/quiz` results—zero extra DB tables needed. | 
| **3. School Validation Survey (`schoolSurvey`)** | **Low (3–4 hrs)** | Directly boosts the **30% Social Responsibility** grade with real "Before vs. After" chart data from Sarajevo high schoolers. | Standalone `/anketa` route. | 
| **4. Parent Share Report (`parentReport`)** | **Low (3–4 hrs)** | Strong storytelling hook for parents vs. student decisions via a public `/report/:token` URL. | Reads existing `profiles` + `quiz_results`. | 
| **5. Micro-Simulations (`microShifts`)** | **Medium (1–2 days)** | Strongest differentiator ("Try before you enroll"): 15-min interactive tasks (e.g., Architect floorplan, Bug fix) loaded from JSON. | Best paired with `careerCompass`. | 
| **6. 2D Career Compass (`careerCompass`)** | **Medium (1 day)** | Visual "wow" moment in live demo: SVG quadrant plotting *Enjoyment* vs. *Skill* from Quiz + Shift scores. | Works with Quiz alone or alongside `microShifts`. | 

## Part 6: Content Pipeline & Seeding (The Final Mile)

Store all university, program, and quiz data as clean JSON files in `/content` so teammates can populate data in parallel without touching backend or frontend code.

### 6.1 Program JSON Structure (`/content/programs/etf-ri.json`)

```
{
  "slug": "unsa-etf-racunarstvo-informatika",
  "universityShortName": "UNSA",
  "fieldCategory": "it_engineering",
  "title": {
    "bs": "Računarstvo i informatika (ETF)",
    "en": "Computing and Informatics (ETF)"
  },
  "degreeCycle": "3+2",
  "instructionLang": "bs",
  "annualTuitionBam": 0,
  "tuitionNotes": {
    "bs": "Redovni studij finansiran iz budžeta (100 KM upisnina); samofinansirajući 1.800 KM/god.",
    "en": "Full-time budget-funded (100 BAM enrollment fee); self-financing 1,800 BAM/year."
  },
  "entranceExam": {
    "bs": "Prijemni ispit iz matematike (obavezan za sve kandidate).",
    "en": "Mandatory mathematics entrance exam for all applicants."
  },
  "pros": {
    "bs": ["Jaka teorijska i matematička osnova", "Visoka prepoznatljivost diplome u BiH i EU", "Minimalni troškovi studiranja na budžetu"],
    "en": ["Strong theoretical and mathematical foundation", "High degree recognition in BiH and EU", "Minimal tuition cost on public budget"]
  },
  "cons": {
    "bs": ["Velike grupe na prvoj godini", "Manje praktičnog rada s modernim web alatima u ranim semestrima"],
    "en": ["Large class sizes in the first year", "Less hands-on work with modern web tools in early semesters"]
  },
  "demandBadges": ["bih", "eu", "global"],
  "quizWeights": {
    "logic": 0.95,
    "creativity": 0.5,
    "theoryFocus": 0.8,
    "practicalFocus": 0.6
  }
}


```

### 6.2 Idempotent Seed Script (`backend/src/db/seed.ts`)

Run `npx tsx src/db/seed.ts` (`INSERT ... ON CONFLICT DO UPDATE`) to populate:

1. **Sarajevo Universities & Programs:** Seed at least 4–5 universities (UNSA, IUS, SSST, Burch) and 8–12 comparable programs across IT, Architecture, Medicine, and Economics so the comparison matrix and quiz produce rich results.

2. **Demo Accounts:** Seed one ready-to-use high school student account (`amina@demo.ba`) and 2–3 verified `uni_student` accounts for live demo purposes.

3. **Optional Module Content:** If `studentQA` or `microShifts` is enabled, the same seed script loads `/content/optional/*.json`.

## Part 7: Chronological Execution Sequence

1. **Milestone 1 — Infrastructure & Core Database:**

   * Set up `docker-compose.yml` (`postgres`, `backend`, `frontend`, `caddy`).

   * Apply your custom PostgreSQL schema (Core Tables) and verify `npx tsx src/db/seed.ts` loads Sarajevo universities and programs cleanly.

2. **Milestone 2 — Core UI & Auth Loop:**

   * Translate finalized Figma screens into Astro pages + Tailwind v4 tokens (`360px` tested, Light/Dark switcher, `BS/EN` dictionary).

   * Wire `/register`, `/login`, `/logout`, and `/me` with role selection.

3. **Milestone 3 — Core Product Completion (`Catalog`, `Compare`, `Quiz`):**

   * Connect `/universities` and `/programs/[slug]` to PostgreSQL APIs.

   * Build the responsive `/compare` view (side-by-side desktop matrix + mobile sticky selector/tabs).

   * Build and test the primary `/quiz` Recommendation Engine returning ranked Sarajevo universities/programs.

4. **Milestone 4 — Select & Wire 2–3 Optional Modules:**

   * Check remaining days before presentation.

   * Flip 2–3 selected flags in `frontend/src/config/modules.ts` from `'hidden'` to `'live'` (e.g., `studentQA` + `archetypeCard` + `schoolSurvey`, or `microShifts` + `careerCompass`) and wire their corresponding backend modules.

5. **Milestone 5 — Demo Freeze & Team Code Walkthrough:**

   * Lock database schema and feature flags 48 hours before demo day.

   * Update `ARCHITECTURE.md` and run a mandatory 30-minute walkthrough so all three teammates can explain every layer of the codebase during random Q&A.
