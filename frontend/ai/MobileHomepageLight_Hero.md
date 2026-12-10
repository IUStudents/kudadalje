# MobileHomepageLight_Hero.md — Build Instructions for Fable

> Historical homepage reference. These notes describe an earlier design or implementation. For current routes, stack, typography and checks, use the [frontend blueprint](blueprint.md) and [frontend agent guide](../AGENTS.md).

> **For Fable:** Read this whole file first, plus `.ai/AGENTS.md`. The Q&A phase is COMPLETE — all Q1–Q10 answers from the user are recorded in §6. Do NOT ask them again. If §2–§8 conflicts with `.ai/AGENTS.md`, `.ai/MobileHomepageLight_Header.md`, `Install.md`, or existing code, stop and ask the user; do not silently diverge.
> **Stack:** Astro + React islands (`.tsx`) + TailwindCSS v4 (Vite plugin, `@theme` in CSS, NO `tailwind.config.js`) + TypeScript strict, all under the existing `frontend/` workspace.
> **Source of truth:** Figma SVG export from the user (`90:1067`, `390 × 534`) and light-mode PNG at `figma/Hero.png`.
> **Hard rule from `.ai/AGENTS.md`:** NEVER hardcode user-facing strings in `.astro`/`.tsx`. All hero copy goes into i18n JSON keys in BOTH `content/i18n/en.json` and `content/i18n/bs.json`. Do not commit or push.

---

## 1. What this is

One mobile-first hero section for **kudadalje**, rendered in `frontend/src/pages/index.astro` immediately below the already-built fixed light header (`frontend/src/components/header/Header.tsx`). Top to bottom:

1. H1 serif headline in ink: `Where to study in Sarajevo, compared clearly.`
2. One burgundy body paragraph: `Side-by-side tuition, pros and cons for the same program at public and private universities — plus answers from verified students.`
3. White search pill (visual-only): `Search a program…`
4. Dark burgundy primary CTA: `Find your program (2-min quiz)`
5. Sage secondary CTA: `Compare programs`
6. A 2px ink bottom rule closing the section.

No hero image, illustration, logo cloud, stats, cards, background pattern, quiz flow, compare page, or section below the rule. The user's Q1 supplied only ONE paragraph for the PNG despite the original template mentioning three — follow Q1: one H1 + one body paragraph.

---

## 2. Design extraction & confirmed answers

### 2.1 Canvas, gutters, responsive
- Figma frame: `390 × 534`, content gutter `20px` left/right, all full-width elements `x=20, width=350`
- Figma frame drop shadow (`filter0_d`) is a presentation shadow — **do not** reproduce on the page
- `frontend/src/components/header/Header.tsx` is `fixed`, `h-16` (64px), `max-w-[1440px]`, `px-5`, `border-b-2 border-text`; `index.astro` already has `<main class="pt-16">` to offset it
- **Q8:** Above mobile, max content width is `1440px` (same as header). Do NOT keep the 350px column at desktop. Use `mx-auto w-full max-w-[1440px] px-5` for the section container. The 350px figure only describes the 390px mobile viewport; at wider widths text/controls may widen within the 1440px cap — use a readable measure (`max-w-prose` or `~65ch`) for paragraphs if QA shows uncomfortably long lines, but do not create a separate desktop layout.
- **Mobile-first 360px (AGENTS.md §1):** all elements must render cleanly at 360px with ≥44px tap targets. All three controls are 52px tall.

### 2.2 Colours — reuse existing tokens in `frontend/src/styles/global.css`; add only what is missing
| Existing token | Hex | Used for |
|---|---|---|
| `--color-bg` | `#fffaF0` | Page background (**Q2** — matches header token; no new token needed) |
| `--color-text` | `#472d30` | H1, secondary CTA text, bottom rule |
| `--color-muted` | `#723d46` | Body copy, search text/border/icon, primary CTA background |
| `--color-alt` | `#ffe1a8` | Primary CTA text |
| — new: `--color-sage` | `#C9CBA3` | Secondary CTA background (from SVG `filter3_d` fill) |
| — new: `--color-surface` | `#FFFFFF` | Search pill background |

Do NOT rename or duplicate `--color-text`/`--color-muted`/`--color-alt`; only append `--color-sage` and `--color-surface` to the existing `@theme` block.

### 2.3 Vertical rhythm (SVG coords, ±2px tolerance)
- H1 block: `y≈44–164`, 3 lines
- Body paragraph: `y≈184–268` (one paragraph only)
- Search pill: `y=301–353` → `h-[52px]`
- Gap search → primary CTA: `12px`
- Primary CTA: `y=365–417` → `h-[52px]`
- Gap primary → secondary CTA: `12px`
- Secondary CTA: `y=429–481` → `h-[52px]`
- Bottom rule: `y=515`, `h-[2px]`, full-bleed across viewport (the SVG paints it at full 390px width, NOT inset by the 20px gutter)

Use Tailwind spacing classes; arbitrary `mt-[Npx]` only where the default scale misses by >2px. No absolute positioning, no fixed section height.

### 2.4 Radii, borders, shadows
- Search pill: `border-[1.5px] border-muted`, `bg-surface`, radius ≈ `18px`, inset shadow from Figma `filter1_i` (dy=4, blur=4, black 20%) — approximate with `shadow-[inset_0_4px_8px_rgba(0,0,0,0.20)]`; verify visually
- Primary CTA: radius ≈ `12px`, shadow `shadow-[0_4px_10px_rgba(0,0,0,0.20)]` (`filter2_d`, dy=4/blur=5)
- Secondary CTA: radius ≈ `12px`, shadow `shadow-[0_4px_10px_rgba(0,0,0,0.10)]` (`filter3_d`, dy=4/blur=5)
- Focus: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text` — follow the existing `IconButton.tsx` pattern; never remove outlines

### 2.5 Typography — Q6 confirmed
- `--font-display: Fraunces` (already in global.css) for H1; `--font-sans: Roboto` (already in global.css) for everything else.
- **Q6:** Google Fonts link in `frontend/src/layouts/BaseLayout.astro` is already present — REUSE it. It currently loads `Fraunces:opsz,wght,SOFT,WONK@9..144,600,0,1` and `Roboto:wght@400` only. Hero CTAs need semibold/bold Roboto — extend the existing link (e.g. add weight 500 and 700 to the Roboto family in the SAME URL) or report a visible mismatch; do NOT add a second stylesheet or `@fontsource` packages.
- H1: Fraunces, ink, ≈30–34px, line-height ≈1.15–1.25, normal tracking
- Body: Roboto, muted, ≈14–15px, line-height ≈1.55
- Search placeholder: Roboto, muted, ≈15px
- CTA labels: Roboto medium/semibold, centred, ≈16–17px — cream `--color-alt` on primary; ink `--color-text` on secondary

### 2.6 Copy — Q1 confirmed (use i18n keys, NOT literals)
| Slot | Exact string (en) | Notes |
|---|---|---|
| H1 | `Where to study in Sarajevo, compared clearly.` | Single `<h1>` on page — confirmed Q5 |
| Body | `Side-by-side tuition, pros and cons for the same program at public and private universities — plus answers from verified students.` | One paragraph; em dash — |
| Search placeholder | `Search a program…` | Ellipsis is U+2026; visual-only, no submit behaviour (Q3) |
| Primary CTA | `Find your program (2-min quiz)` | Relative placeholder href (Q4) |
| Secondary CTA | `Compare programs` | Relative placeholder href (Q4) |

Bosnian (`bs`) translations for all five keys MUST be added by Fable. If unsure of wording, ask the user for the bs copy before writing it; do not machine-translate silently.

### 2.7 Search icon — Q7 confirmed
- Use an EXISTING icon set: Q7 says "Existing". No icon library is installed yet (`frontend/package.json` has no lucide/react-icons). Ask the user in Task 1.4 which package to install (recommended: `lucide-react`, `Search` icon) OR whether to reuse the existing custom icon pattern in `frontend/src/components/icons/` (e.g. add `IconSearch.tsx` following `IconSun.tsx` style). Do NOT install a package without that answer. If an icon package is installed by the user, use its glyph with `stroke-muted` and `size-6`. If the custom route is chosen, create `frontend/src/components/icons/IconSearch.tsx` with the magnifier from the SVG (circle ≈ `(75.7,326.2) r≈5.8`, handle to `(83.2,333.7)`), `aria-hidden="true"`, currentColor stroke width 2, round caps.
- No other icons appear in the design.

### 2.8 Behaviour — Q3/Q4 confirmed
- Search is **visual-only**: render a disabled-submit `<form role="search">` or a non-submitting input with `type="search"`; no autocomplete, no routing, no results. Keep `SearchPill.tsx` as a React island ONLY if an interactive focus state/spellcheck behaviour is needed; otherwise a static `.astro` markup is preferable to reduce hydration. Decide in Task 1.4 with the user's Q7 answer.
- Both CTA `href`s are relative placeholders (e.g. `/quiz`, `/compare` OR `#` — choose consistent relative paths and report them in the final summary; user said "relative URL, keep as placeholder").

---

## 3. Task breakdown

### Task 1 — Audit before touching code
- [ ] 1.1 Read `.ai/AGENTS.md`, `.ai/MobileHomepageLight_Header.md`, `Install.md`, `frontend/package.json`, `frontend/astro.config.mjs`, `frontend/tsconfig.json`, `frontend/src/styles/global.css`, `frontend/src/layouts/BaseLayout.astro`, `frontend/src/pages/index.astro`, `frontend/src/components/header/Header.tsx`, `frontend/src/components/ui/IconButton.tsx`, and one icon file (`frontend/src/components/icons/IconSun.tsx`)
- [ ] 1.2 Confirm reused items: `BaseLayout` (fonts, `lang="en"`, css import), header (fixed h-16, max-w-1440), existing theme tokens, `IconButton` pattern, `main.pt-16`. Report gaps instead of duplicating
- [ ] 1.3 Confirm no `lucide-react`/`react-icons` installed — ask the user for the Q7 icon package choice, and whether BS translations are available now
- [ ] 1.4 Ask ONLY any new questions discovered from the audit; Q1–Q10 are already answered, do not re-ask

### Task 2 — Design tokens & global styles
**File:** `frontend/src/styles/global.css` (extend, do not replace)
- [ ] 2.1 Keep `@import 'tailwindcss';` first
- [ ] 2.2 Append to `@theme`: `--color-sage: #C9CBA3; --color-surface: #FFFFFF;` (reuse `--color-bg/text/muted/alt`; update `--color-bg` to `#FFFAF0` only if Q2's uppercase hex differs from existing `#fffaF0` — it does not)
- [ ] 2.3 No global margin/padding resets beyond Tailwind preflight; no `tailwind.config.js`
- [ ] 2.4 Add only custom shadow utilities if §2.4 values cannot be expressed as arbitrary Tailwind classes

### Task 3 — i18n content & types (AGENTS.md §1 non-negotiable)
**Files:** `content/i18n/en.json`, `content/i18n/bs.json` (create dirs if absent; confirm location with user if a different i18n path already exists), `frontend/src/data/hero.ts` (typed keys only)
- [ ] 3.1 Add keys: `hero.title`, `hero.body`, `hero.searchPlaceholder`, `hero.primaryCta`, `hero.secondaryCta` to BOTH JSON files
- [ ] 3.2 `frontend/src/data/hero.ts` exports a typed `heroKeys` object (string literals of the keys) — NO user-facing text in TS/TSX
- [ ] 3.3 Choose a translation lookup pattern consistent with the project (ask if none exists). In an Astro component, import the correct JSON and pass translated strings as props to React islands; do not fetch at runtime
- [ ] 3.4 Hrefs (`/quiz`, `/compare` or similar relative placeholders) live in `hero.ts` as a `heroHrefs` object, not in i18n (not user-facing text)

### Task 4 — Reusable UI elements
**Folder:** `frontend/src/components/ui/`
- [ ] 4.1 `Button.tsx` — follow `IconButton.tsx` conventions (type alias props, `className = ''`, `cursor-pointer`, focus ring, `transition-*`). Props: `variant: 'primary-dark' | 'sage'`, `href: string`, `children: ReactNode`, `className?: string`. Variants encode §2.2/§2.4: `h-[52px]`, `rounded-xl`, `w-full`, centred Roboto medium/semibold label. Render `<a href>`, not `<button>`
- [ ] 4.2 `SearchPill.tsx` (React or Astro per Task 1.4): `bg-surface border-[1.5px] border-muted rounded-[18px] shadow-[inset_0_4px_8px_rgba(0,0,0,0.20)]`, icon from Task 1.4 on the left (`size-6 text-muted`), `<input type="search">` with placeholder from i18n, `aria-label` from i18n (`hero.searchPlaceholder` is acceptable as the label), `role="search"` on form, `onSubmit` prevented / `button type="button"` only — visual-only per Q3
- [ ] 4.3 Container: reuse the header's inline pattern `mx-auto w-full max-w-[1440px] px-5`; do not create a separate Container component unless the user asks
- [ ] 4.4 Icons: follow Q7 answer — installed library glyph OR new `frontend/src/components/icons/IconSearch.tsx` following existing custom icon style. Never hand-copy Figma `<path>` blobs

### Task 5 — Layout / page background
**File:** `frontend/src/layouts/BaseLayout.astro` (extend only if needed)
- [ ] 5.1 `lang="en"` (Q10) already present — keep it
- [ ] 5.2 Add `<meta name="description" content="…">` only from user-provided text; Q10 gave only the title `KudaDalje.info`, which `index.astro` should set via `<BaseLayout title="KudaDalje.info">`. If no description was provided, omit the tag and report it
- [ ] 5.3 Extend the Google Fonts URL for Roboto weights needed by CTAs (§2.5); do not duplicate the link
- [ ] 5.4 Body background already `var(--color-bg)` = `#fffaF0` (Q2) — no change needed

### Task 6 — Hero section component
**File:** `frontend/src/components/home/MobileHomepageLightHero.astro`
- [ ] 6.1 Astro component importing i18n JSON for `en` (default), typed `heroKeys`/`heroHrefs` from `frontend/src/data/hero.ts`, `Button`, `SearchPill`; if i18n runtime selection exists, accept `lang` prop — do not hardcode both languages into the component
- [ ] 6.2 Structure: `<section aria-labelledby="hero-heading">` → full-bleed content container → `<h1 id="hero-heading" class="font-display ...">` → `<p class="text-muted ...">` → `SearchPill` → `Button` stack → bottom rule. The bottom rule must be a full-bleed `<div class="h-[2px] w-full bg-text">` OUTSIDE the `px-5` container (or an `hr` with `border-0`)
- [ ] 6.3 Spacing per §2.3; text wraps naturally at 360/390/430px; no fixed section height
- [ ] 6.4 Exactly one `<h1>` on the page (Q5) — Header has none

### Task 7 — Page assembly
**File:** `frontend/src/pages/index.astro` (extend, do not replace)
- [ ] 7.1 Compose: `BaseLayout` → `Header client:load` (existing) → `<main class="pt-16">` → `MobileHomepageLightHero`. Nothing else from this spec
- [ ] 7.2 `title="KudaDalje.info"` (Q10)

### Task 8 — Accessibility, responsive & QA (AGENTS.md §1)
- [ ] 8.1 Contrast report with actual ratios: `--color-alt` on `--color-muted`, `--color-text` on `--color-sage`, `--color-muted` on `--color-bg`. Flag failures; do not silently change approved colours
- [ ] 8.2 Keyboard: search input and CTAs reachable, visible focus rings; 44px minimum tap targets (controls are 52px)
- [ ] 8.3 Test widths 360px, 390px, 430px, 768px, 1440px. At 1440px content caps at 1440px with px-5 gutter (Q8). Report any horizontal overflow
- [ ] 8.4 Visual diff against `figma/Hero.png` at 390px: H1 line breaks, spacing, pill border/inner shadow, CTA shadows, full-bleed rule
- [ ] 8.5 Run `cd frontend && npm run check` (`tsc --noEmit` per AGENTS.md) and `npm run build`. Report exact commands and results. If `npm run check` script is missing, run `npx tsc --noEmit` from `frontend/` and report that
- [ ] 8.6 No console errors or hydration errors

### Task 9 — Handoff (AGENTS.md §1, Dev 1 row only)
- [ ] 9.1 Update ONLY Dev 1 row in `.ai/AGENTS.md` Section 4 with hero status; do not edit Dev 2/Dev 3 rows
- [ ] 9.2 Add exactly one line to Section 5 handoff log, e.g. `[YYYY-MM-DD] [Dev 1] Built mobile light hero per 90:1067/Hero.png ...`
- [ ] 9.3 Do NOT run `git commit` or `git push`

---

## 4. File map — use the existing `frontend/` directory, not root `src/`

```
content/i18n/en.json                          (create — Task 3)
content/i18n/bs.json                          (create — Task 3)
frontend/src/data/hero.ts                     (Task 3 — typed keys/hrefs only)
frontend/src/components/ui/Button.tsx         (Task 4.1)
frontend/src/components/ui/SearchPill.tsx     (Task 4.2)
frontend/src/components/icons/IconSearch.tsx  (Task 4.4, only if custom-route Q7)
frontend/src/components/home/MobileHomepageLightHero.astro (Task 6)
frontend/src/styles/global.css                (extend — Task 2)
frontend/src/layouts/BaseLayout.astro         (extend — Task 5)
frontend/src/pages/index.astro                (compose — Task 7)
.ai/AGENTS.md                                 (Dev 1 row + log only — Task 9)
```

Note: the workspace currently has `frontend/` (lowercase). The user wrote "Frontend/src" colloquially — use exactly `frontend/src`.

---

## 5. Out of scope — do NOT build from this file
Search results/autocomplete, quiz flow, compare page, routing beyond placeholder CTAs, analytics, Fastify API calls (Fastify is a separate server; never import into Astro), dark mode (empty `:root.dark` stays untouched), desktop/tablet-specific layout, sections below the hero, optional modules, DB work.

---

## 6. Questions — answered by the user (DO NOT RE-ASK)

- **Q1 — Exact copy:** H1 = `Where to study in Sarajevo, compared clearly.` Body = `Side-by-side tuition, pros and cons for the same program at public and private universities — plus answers from verified students.` Only ONE paragraph (no paragraph 2/3). PNG at `figma/Hero.png` is the reference.
- **Q2 — Background:** `#FFFAF0` (already `--color-bg` in `frontend/src/styles/global.css`).
- **Q3 — Search:** Placeholder/visual only. No submit behaviour, no autocomplete.
- **Q4 — CTAs:** Relative URLs, placeholders. Choose consistent relative paths and report them.
- **Q5 — H1:** Yes, this is the page's only `<h1>`; H1 is paragraph 1 (`Where to study…`).
- **Q6 — Fonts:** Roboto via the EXISTING Google Fonts link in `BaseLayout.astro`; keep Fraunces display. No `@fontsource` packages.
- **Q7 — Search icon:** "Existing" — but no icon library is installed. Ask which package to install or whether to follow the custom `frontend/src/components/icons/` pattern (Task 1.3).
- **Q8 — Wider screens:** Max content width `1440px`.
- **Q9 — Existing code:** `src/` does not exist at root; the real code is `frontend/src/`. Header HAS been built — reuse it. Project AGENTS.md is the source of truth.
- **Q10 — Language/meta:** `lang="en"`, title `KudaDalje.info`, no description provided (omit meta description unless supplied).

### New questions Fable may ask in Task 1 only (not a blocker for the rest of §3):
- N1: Q7 icon — install `lucide-react` and use `Search`, or add a custom `IconSearch.tsx` following `frontend/src/components/icons/`? Answer: Create custom 'IconSearch.tsx'
- N2: BS translations for the five hero strings — can the user provide them, or should Fable put placeholder Bosnian text for Dev 3 to replace? Answer: create a bs.json file and add all the en words that need to be manually translated by us later
- N3: Exact i18n path — `content/i18n/*.json` at repo root as AGENTS.md states, or does Dev 3 already use a different path in a branch? Answer: it exists in frontend/content/i18n/bs.json

---

## 7. Done means
All §3 tasks checked, `npm run check`/`tsc --noEmit` and `npm run build` passing in `frontend/`, §8.4 visual diff reported, AGENTS.md Dev 1 row + one log line updated, and a short Fable summary listing: files created vs reused, i18n keys added, icon choice, CTA placeholder paths, and any design approximation (especially §2.4 shadows and §2.5 sizes) with reason. No git commit/push.
