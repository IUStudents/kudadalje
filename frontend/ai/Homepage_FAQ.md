# Homepage — Implementation Spec (Penpot → Fable)

> Historical homepage reference. These notes describe an earlier design or implementation. For current routes, stack, typography and checks, use the [frontend blueprint](blueprint.md) and [frontend agent guide](../AGENTS.md).

**Design source:** Penpot file `7d5e2cb5-c062-80eb-8009-091900919112`, page `913b07b5-58b7-80a6-8009-0918b6c91086`, board `a9ede85f-ba58-5d29-9824-2726cf1d682e`
**Target project:** `frontend/` (React 19 + TanStack Router + Tailwind v4 + TypeScript)
**Boards covered:** `Home · Desktop 1440 · Light` (`0c81681a-41a4-5e61-98e8-8738ec660eaf`) and `Home · Mobile 390 · Light` (`68416e35-80fc-5a62-9c22-5e9d288dc4b3`), plus their `Dark` counterparts.

---

## 0. How to use this document (mandatory reading for the AI model)

You are the AI assistant that will implement this homepage. Follow this order **exactly**.

### Step 1 — Read everything first
1. Read **all** tasks and subtasks in this file from §1 to §10 before writing a single line of code.
2. Read the existing files below so you do not reinvent components that already exist:

| File | Why it matters |
|---|---|
| `src/routes/index.tsx` | Homepage section composition |
| `src/layouts/BaseLayout.tsx` | Title/meta wrapper used by the route |
| `src/components/header/Header.tsx` | Fixed 64px mobile and 72px desktop header with a 1px bottom border |
| `src/components/header/Logo.tsx`, `MenuButton.tsx`, `src/lib/theme.ts` | Parts of the header |
| `src/components/home/Hero.tsx` | Responsive hero with localized copy |
| `src/components/home/PopularPrograms.tsx` | Existing grid → heading row + cards |
| `src/components/programs/ProgramCard.tsx`, `SeeAllProgramsCard.tsx` | Mirrored-corner cards |
| `src/components/ui/Button.tsx`, `SearchPill.tsx`, `IconButton.tsx`, `SectionHeading.tsx` | Reusable primitives |
| `src/data/hero.ts` (`heroKeys`, `heroHrefs`), `src/data/popularPrograms.ts` (`getPopularSection`) | Current data sources |
| `src/lib/i18n.ts`, `content/i18n/en.json`, `content/i18n/bs.json` | English and Bosnian dictionaries and locale selection |
| `src/styles/global.css` | Light and dark palette tokens, including the menu backdrop |

### Step 2 — Ask clarifying questions before coding
3. Go through the **Open Questions list** in §9. Every item marked `[BLOCKING]` must be resolved before implementation; items without that mark may be resolved while implementing.
4. Present the questions to the user in a **single numbered batch**, grouped by section, quoting the ID (`Q3`) so answers are easy to map.
5. Do not ask about anything this document already answers explicitly. If the design and this document disagree, ask — do not silently pick one.

### Step 3 — Fold the answers back in
6. Write every received answer into **§11 (Answer log)** of this file (ID → answer). Commit that update so decisions stay traceable.
7. Build the code using this spec **plus** the answers. Answers override this spec where they conflict; if an answer contradicts a design fact, record it under §11 `### Deviations`.
8. If an answer is still ambiguous, ask **one** focused follow-up for that item only — do not restart the whole question batch.

### Step 4 — Implement and verify
9. Implement in the task order of §1 (tokens → primitives → sections → wiring → dark mode → i18n/a11y/responsive → QA).
10. Run `npm run check` (tsc) and `npm run build`; fix all errors before reporting.
11. Go through the §8 checklist, then record remaining gaps in §11 `### Deviations`.

**Golden rules**
- Never break an existing component's props without asking first.
- Never hardcode section copy in JSX — it belongs in `content/i18n/en.json` (keys mirrored to `bs.json` once Q1 is answered).
- Never introduce a raw hex value inside a component; extend `src/styles/global.css` tokens instead.
- Every interactive element must be keyboard reachable with a visible focus ring.
- Do not delete working code you cannot verify is unused.

---

## 1. Task overview (execution order)

| # | Task | Depends on | Blocks |
|---|------|-----------|--------|
| T1 | Design tokens & typography | — | all |
| T2 | Layout primitives (`Container`, `Section`) | T1 | T3–T8 |
| T3 | Header (mobile 64px / desktop 72px) | T2 | T9 |
| T4 | Hero (eyebrow, H1, body, search, 2 CTAs) | T2 | T9 |
| T5 | Comparison preview card | T2 | T9 |
| T6 | Popular fields section | T2 | T9 |
| T7 | How it works section | T2 | T9 |
| T8 | Beta feedback banner + Footer | T2 | T9 |
| T9 | Page composition in `src/routes/index.tsx` | T3–T8 | T10 |
| T10 | Dark mode | T9 | T11 |
| T11 | i18n, accessibility, responsive QA | T9, T10 | T12 |
| T12 | Final QA against §8 | T11 | done |

---

## 2. Global design facts

### 2.1 Colour tokens

| Token (`@theme` in `global.css`) | Light | Dark | Usage |
|---|---|---|---|
| `--color-bg` | `#fffaf0` | `#472d30` | Page background, header, hero, popular fields |
| `--color-text` | `#472d30` | `#ffe1a8` | Headings, primary text, light-mode borders |
| `--color-muted` | `#723d46` | `#c9cba3` | Body copy, secondary text, primary button bg |
| `--color-alt` | `#ffe1a8` | `#723d46` | Alternate surface, including the beta banner and comparison chip. |
| `--color-icon` | `#1d1b20` | `#ffe1a8` | Icon colour (existing token) |
| `--color-sage` | `#c9cba3` | `#723d46` | "How it works" bg, icon tiles, comparison cell borders |
| `--color-surface` | `#ffffff` | `#5c3539` | Cards, search field |
| `--color-accent` | `#e26d5c` | `#e26d5c` | Step number badges |
| `--color-shadow` | `rgb(0 0 0 / 0.2)` | unchanged | Card shadows |

> `--color-accent` (`#e26d5c`) is **missing** from `global.css` and must be added (T1.1). The dark column is the target for T10.

### 2.2 Typography

- **Display:** `Fraunces` 600 for the logo wordmark, H1, and section headings. Keep the existing `fontVariationSettings: "'SOFT' 0, 'WONK' 1"` pattern from `SectionHeading`.
- **UI/body:** `DM Sans` 400/600/700. ⚠️ `global.css` currently declares `--font-sans: Roboto, …` — must become DM Sans (see Q2).

| Role | Desktop | Mobile |
|---|---|---|
| H1 (hero) | Fraunces 56 / 600 / lh 1.107 | 34 / 600 / lh 1.18 (existing) |
| Section heading | Fraunces 32 / 600 / lh 1.25 | 28 / 600 (existing `SectionHeading`) |
| Hero body | 18 / 400 / lh 1.4, max-width 336 | 14 / 400 / lh 1.57, centred, max-width 270 |
| Eyebrow | 13 / 700 | 13 / 700 |
| Button label | 16 / 700 | 16 / 700 (current `Button.tsx` uses `font-medium` → Q7) |
| Card title | 16–17 / 700 | 16 / 700 |
| Card body | 12–15 / 400 | 12–15 / 400 |
| Footer column heading | 15 / 700 | 15 / 700 |
| Footer link | 15 / 400 | 15 / 700 (mobile board) → Q13 |
| Copyright | 13 / 400 | 13 / 400; legal row 10 / 400 |

### 2.3 Section geometry

**Desktop 1440** — outer board 1440, inner container **1200** centred with a 20px page gutter:

| Section | Height | Block padding | Inner structure |
|---|---|---|---|
| Header | 72 | — | container 1200 × 44, 1px bottom border `#c9cba3` |
| Hero | 566 | 72 | 2 columns, 64px gap: text block (H1 width 800) / `CTAs` column |
| Comparison | 641 | 60 | `Comparison preview` 600 × 521 centred, br 20, 1.5px `#c9cba3` stroke |
| Popular fields | 340 | 64 | heading row (44) + cards row (144), 24px gap |
| How it works | 315 | 72 | heading (40) + steps row (107), 24px gap, bg `#c9cba3` |
| Beta feedback | 236 | 56 | card 1200 × 124, `bg-alt`, diagonal 8px/24px corners, 1px `border-text`, padding 32 |
| Footer | 340 | 56 | container 1200 × 228, bg `#472d30` |

**Mobile 390** — gutter 20, content width 350. Section order and heights: Header 64 → Hero 502 → **Popular programs 618** → How it works 384 → Beta 232 → Footer 480. Vertical padding 32, gaps 16. *Note: the mobile board has no comparison preview; the order also differs from desktop (popular before how-it-works) → see Q3.*

---

## 3. T1 — Design tokens & typography

### T1.1 Colour tokens
- **T1.1.1** Add `--color-accent: #e26d5c;` to the `@theme` block in `src/styles/global.css`.
- **T1.1.2** Keep the existing comment referencing the Figma node; do not delete tokens.
- **T1.1.3** Confirm Tailwind generates `bg-accent`, `text-accent`, `border-accent`, `outline-accent`.

### T1.2 Fonts
- **T1.2.1** Change `--font-sans` to `'DM Sans', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif`.
- **T1.2.2** Ensure `Fraunces` (600, variable) and `DM Sans` (400/500/600/700) are actually loaded — check `index.html` / `public/` for existing `@font-face` or `<link>` tags and follow that approach (Q2).
- **T1.2.3** Verify both `font-display` and `font-sans` render as expected on `/`.

### T1.3 Shadows (already established — reuse, don't re-invent)
- **T1.3.1** Cards: `shadow-[0_4px_8px_rgba(0,0,0,0.20)]` (as in `ProgramCard`).
- **T1.3.2** Search input: `shadow-[inset_0_4px_8px_rgba(0,0,0,0.20)]` (as in `SearchPill`).

---

## 4. T2 — Layout primitives

- **T2.1** Create `src/components/ui/Container.tsx`: `mx-auto w-full max-w-[1200px] px-5`. Existing sections use `max-w-360` (1440px) — keep the outer 1440 shell where it already exists (header, hero) and use the 1200 container for content, unless Q15 says otherwise.
- **T2.2** Create `src/components/ui/Section.tsx` with props `as`, `id`, `padding` (`sm` 32 / `md` 56 / `lg` 64 / `xl` 72), `bg` (token name), `labelledBy`. It renders `<section aria-labelledby>` + inner `Container`.
- **T2.3** Migrate existing markup to `Container`/`Section` only where the rendered output stays pixel-identical.

---

## 5. T3 — Header

**Original header before redesign:** `Header.tsx` — `fixed h-16`, `border-b-2 border-text`, shadow, `Logo` left, `ThemeSwitcher` + `MenuButton` right.

### T3.1 Desktop (≥ 768px)
- **T3.1.1** Height 72px, `bg-bg`, bottom border 1px `#c9cba3`, flat (no shadow) → Q4.
- **T3.1.2** Container 1200, `justify-between`, three groups:
  - **Logo** 144 × 26 — `KudaDalje` Fraunces 22/600 `#472d30` + `.info` DM Sans 14/400 `#723d46`.
  - **Primary links** (450px): `Universities`, `Programs`, `Compare`, `Match quiz` — each a 44px-tall link, DM Sans 15/700 `#472d30`, gap ~10px.
  - **Actions** (196px): `Search` 44×44 `#ffe1a8`, `Theme switcher` 44×44 `#ffe1a8`, `Log in` text button 84×44, `Sign up` 95×44 filled `#723d46` with `#ffe1a8` label.
- **T3.1.3** Reuse `IconButton` (`variant="alt"`) for the two 44×44 icon buttons.

### T3.2 Mobile header (below 1024px)
- **T3.2.1** Height 64px; right group: three 44×44 buttons bg `#ffe1a8` — `Icon/user` (Account), `menu` (Menu), `Icon/moon` (Theme) — then the Logo on the left of the row per design order (buttons right, logo left; verify against the mobile board).
- **T3.2.2** The hamburger opens a dialog containing the navigation links, Login and Register. Its full-screen backdrop applies a 16px blur and a 50% tint in both themes. Light mode uses the sage token and dark mode uses the page background token.
- **T3.2.3** Account/Menu are real `<button>`s with `aria-label` ("Open account", "Open menu"); their behaviour is Q5.

### T3.3 Behaviour
- **T3.3.1** Keep `fixed`; main content offset `pt-16` mobile / `lg:pt-18` desktop.
- **T3.3.2** Keep the existing `.dark` toggle + `localStorage` persistence from `src/lib/theme.ts`.
- **T3.3.3** Do not invent a scrolled/condensed header state — the design shows none.

---

## 6. T4–T8 — Page sections

### T4 Hero
- **T4.1 Eyebrow** — pill 190×28, bg `#ffe1a8`, padding 6/12, text `Sarajevo · Public & private`, DM Sans 13/700 `#472d30`, fully rounded. Desktop only (mobile board starts with the H1) → Q17.
- **T4.2 H1** — "Where to study in Sarajevo, compared clearly." Fraunces 56/600, lh 1.107, `#472d30`, max-width 800. Mobile: 34px, centred (existing).
- **T4.3 Body** — "Side-by-side tuition, pros and cons for the same program at public and private universities — plus answers from verified students." 18/400 lh 1.4 `#723d46`, width 336. Mobile: 14/400, centred.
- **T4.4 Search** — desktop: search control at the top of the CTAs column; mobile: existing `SearchPill` (white, br 18, 1.5px `#723d46` border, inset shadow, leading icon). Placeholder wording: design says "Search a program or university", i18n says "Search a program…" → Q6.
- **T4.5 Buttons** — 52px tall, full width in their column:
  - Primary: bg `#723d46`, label `#ffe1a8`, text "Find your program (2-min quiz)".
  - Secondary: bg `#c9cba3`, label `#472d30`, text "Compare programs".
  - Desktop: stacked column (52 + 52 + 12 gap) in the right half. Mobile: stacked full-width in the order Search → Primary → Secondary.
- **T4.6 Links** — keep `heroHrefs.primary = /quiz` and `heroHrefs.secondary = /compare` from `src/data/hero.ts` unless Q8 says otherwise.
- **T4.7 Mobile divider** — full-bleed 2px `#472d30` rule below the hero (already implemented) — keep.
- **T4.8 Data** — build the hero from `getTranslations(locale)` passed in as props instead of importing `en.json` inside the component (fix `MobileHomepageLightHero`).

### T5 Comparison preview card (tablet and desktop)
- **T5.1 Wrapper** — section 641px tall, 60px block padding, centred card **600 × 521**, `bg-surface`, br 20, 1.5px `#c9cba3` stroke, internal padding 24, column gap 16.
- **T5.2 Chip** — 138 × 22, bg `#ffe1a8`, padding 4/10, "Sample comparison", DM Sans 12/700 `#472d30`.
- **T5.3 Title block** — "Software Engineering" Fraunces 24/600 `#472d30`; subtitle "Same major · three universities" DM Sans 14/400 `#723d46`.
- **T5.4 Column header row** — three 178 × 32 cells, padding 8, labels `Private`, `Private`, `Public`; backgrounds `#ffe1a8`, `#ffe1a8`, `#c9cba3`; label 16px `#472d30`.
- **T5.5 Metric rows** — cells 178 × 41, padding 10, bg `#fffaf0`, 1.5px `#c9cba3` stroke; the row label sits **under** the three cells (`#723d46`, 12/700). Visual order top→bottom with exact values (the frame uses `column-reverse` — reproduce visually, not structurally):

  | Row label | Cell 1 | Cell 2 | Cell 3 | Highlight |
  |---|---|---|---|---|
  | Entrance exam | Yes | No | Yes | cell 3 (`#ffe1a8`) |
  | Language | English | English | Bosnian | — |
  | Duration | 3 + 2 | 4 + 1 | 3 + 2 | — |
  | Tuition per year | 5,200 BAM | 6,000 BAM | Budget or 2,200 BAM | cell 2 (`#ffe1a8`) |

- **T5.6 Footnote** — "Illustrative values for layout only", DM Sans 12/400 `#723d46`.
- **T5.7 Component** — build `src/components/home/ComparisonPreview.tsx` driven by a typed model (`{ chip, title, subtitle, columns: [{label, tone}], rows: [{label, values, highlightIndex?, highlightTone?}] }`) so real data can replace the sample. Data lives in `src/data/comparisonPreview.ts`, copy stays in the component's data file, not inline JSX.
- **T5.8 Visibility** — Hide the entire section below 768px. Show the compact two-column preview from 768px to 1023px and the full three-column table from 1024px.

### T6 Popular fields
- **T6.1 Heading row** — left "Popular fields" Fraunces 32/600 `#472d30`; right "View all programs" link DM Sans 15/700, underlined, 18×18 arrow icon → `/programs`.
- **T6.2 Grid** — desktop: 5 cards of 227 × 144 in one row, ~13px gap; mobile: 2 columns of 165 × 158, 12px gap, 4 cards + the "All programs" card as the 5th tile.
- **T6.3 Card** — white `Box var. 1` with mirrored corners (top-left + bottom-right rounded, other two square), 1px border, 40 × 40 icon tile bg `#c9cba3` br 12, 2-line title DM Sans 14/700 `#472d30`, footer line DM Sans 12/400 `#723d46`. Existing `ProgramCard` (variant `'a'`/`'b'`, 8/24 radii, shadow, centred description) is close but not identical → Q18.
- **T6.4 Content** — 5 entries (Engineering, Economics, Medicine, Law, Psychology) already exist in `en.json`. Design subtitles: "Design, languages, history", "Law, politics, psychology", "Medicine, dentistry, nursing", "Finance, management, marketing" (+ one missing for the 5th) — mapping is not 1:1 with the current order → Q10.
- **T6.5 "All programs" card** — reuse `SeeAllProgramsCard` (sage bg, grid icon, underlined label), 165 × 158 on mobile, mobile-only per current behaviour → Q18.
- **T6.6 Heading wording** — desktop says "Popular fields", mobile board and `en.json` say "Popular programs" → Q10.

### T7 How it works
- **T7.1 Section** — bg `#c9cba3`, 72px desktop / 32px mobile block padding, heading "How it works" (Fraunces 32/600 `#472d30`). In the frame the heading is below the cards (`column-reverse`); the final DOM should be heading → cards unless Q11 says otherwise.
- **T7.2 Step card** — 389 × 107 desktop, 350 × 80 mobile, `bg-surface`, 1px `border-text` outline, 8px top-left/bottom-right and 24px top-right/bottom-left corners, padding 16, horizontal layout: 40 × 40 badge (bg `#e26d5c`, br 12, number DM Sans 20/700 `#fffaf0`), then text block (title 17/700 `#472d30`, body 15/400 `#723d46`).
- **T7.3 Copy**
  1. `1` — "Take the quiz" — "Answer 5 quick questions and get your top 3 program matches."
  2. `2` — "Compare tuition & pros/cons" — "See the same major side by side across public and private universities."
  3. `3` — "Ask verified students" — "Get honest answers from current students and alumni."
  - Note: the frame stacks them in reverse (3, 2, 1 top→bottom). Render in numeric order 1 → 2 → 3 unless Q11 says the design order is intentional.
- **T7.4** Implement `NumberBadge` as a `<span>` (not `IconButton`) — 40px, br 12, bg `#e26d5c`.
- **T7.5** Cards are informational (no arrow/chevron in the design) → Q11 if links are wanted.

### T8 Beta feedback + Footer
- **T8.1 Beta banner** — desktop card 1200 × 124, `bg-alt`, diagonal 8px/24px corners, 1px `border-text`, padding 32; heading "Help shape KudaDalje" Fraunces 24/600 `#472d30`; body "We are in beta. Tell us what works and what does not — it takes about 3 minutes." 16/400 `#723d46`; link "Take the beta survey" 16/700 `#472d30` + arrow, right-aligned on desktop.
- **T8.2 Beta mobile** — card 350 × 168, padding 20, gap 8, stacked: title → body → link.
- **T8.3** Survey destination is unknown → Q12.
- **T8.4 Footer** — bg `#472d30`, desktop padding 56, mobile 32/20. Contents: logo (Fraunces 22/600 `#ffe1a8` + `.info` DM Sans 14/400 `#c9cba3`), tagline "General information about universities and faculties in Sarajevo." (15/400 `#c9cba3`), **Explore** column (Universities, Programs, Compare, Match quiz, About, Contact Us), **Community** column (Ask a student, For alumni, Beta survey), then the legal row: "© 2026 KudaDalje.info" (13/400 `#c9cba3`); mobile also shows "© 2026 KudaDalje. All Rights Reserved." plus Privacy Policy / Cookie Settings / Terms at 10/400.
- **T8.5 Footer link style** — desktop 15/400 `#c9cba3`, mobile 15/700 `#ffe1a8` → Q13 (keep the breakpoint split unless told otherwise).
- **T8.6** Use plain `<a>` unless the route exists and should be a TanStack `Link` → Q14.

---

## 7. T9–T11 — Wiring, dark mode, i18n, accessibility

### T9 Page composition
- **T9.1** The root route owns the fixed header, main outlet and footer. The index route renders Hero, ComparisonPreview (tablet and desktop), PopularPrograms, HowItWorks and BetaFeedback inside BaseLayout.
- **T9.2** Section order must match the design **per breakpoint** (desktop puts comparison + popular before how-it-works; mobile board shows popular → how-it-works) → Q3.
- **T9.3** Replace `MobileHomepageLightHero` with one responsive `Hero` (or keep it and add a desktop variant) → Q16. Check for other importers before deleting the file.
- **T9.4** Components receive copy via props or a `locale` parameter; only `src/lib/i18n.ts` and `src/data/*` may import the JSON files (fix the direct `en.json` import in `MobileHomepageLightHero`).

### T10 Dark mode
- **T10.1** Implement the dark column from §2.1 inside the existing `:root.dark { … }` block in `global.css` and delete the `Q2 … placeholder` TODO comment.
- **T10.2** Prefer token swapping (no `dark:` variants per component). Where a dark-only asset is needed, use `dark:` utilities sparingly.
- **T10.3** Verify: How it works bg `#723d46`, cards `#5c3539`, footer `#723d46`, headings `#ffe1a8`, body `#c9cba3`, primary button inverted (`#ffe1a8` bg / `#472d30` label), number badge unchanged.
- **T10.4** No theme flash on load — apply the stored theme before first paint (inline script in `index.html` reading the same `localStorage` key `src/lib/theme.ts` uses).
- **T10.5** Contrast: body text ≥ 4.5:1, large text ≥ 3:1 in both modes.

### T11 i18n, accessibility, responsive
- **T11.1** Add new keys to `content/i18n/en.json` under `home.*`: `hero.eyebrow`, `comparison.*`, `popular.*` (title/subtitles), `howItWorks.*`, `beta.*`, `footer.*`. Keep all existing keys.
- **T11.2** Mirror every key into `content/i18n/bs.json` (currently `{}`, typed as `Translations`) — English fallback + `TODO (translate)` until Q1 is answered.
- **T11.3** Accessibility: exactly one `<h1>` (hero); `<h2>` per section; footer groups as `<nav aria-labelledby>`; decorative SVGs `aria-hidden="true"`; icon-only buttons have `aria-label`; focus ring `2px` with `2px` offset in `--color-text`.
- **T11.4** Breakpoints: mobile ≤ 767, tablet 768–1023 (not designed → Q15), desktop ≥ 1024, design width 1440.
- **T11.5** Icons as inline SVG components; any raster asset must be exported into `public/` and given `alt` text.

---

## 8. T12 — QA checklist

- [ ] `npm run check` and `npm run build` pass.
- [ ] 1440px: section heights within ±8px of §2.3; content container 1200.
- [ ] 390px: section order and heights within ±12px of the mobile board.
- [ ] At 767px, Popular Programs follows the hero with no comparison gap. At 768px and 1023px, check for two columns. At 1024px, check for three.
- [ ] In both themes, each How it works step and the beta banner has a 1px text-colored outline and diagonal 8px/24px corners matching Popular Programs.
- [ ] Copy matches the design character-for-character (`·`, `—`, `©`, `5,200 BAM`).
- [ ] Dark mode: no light backgrounds remain; all text legible.
- [ ] Theme persists across reload; no flash.
- [ ] Keyboard: header → hero → sections → footer, all focus states visible.
- [ ] Every CTA resolves to its agreed route (Q8, Q12).
- [ ] No raw hex inside `src/components` (search for `#`).
- [ ] No component imports `content/i18n/*.json` directly.

---

## 9. Open questions (ask as one batch, grouped, with IDs)

### Copy & localisation
- **Q1 `[BLOCKING]`** Should all new strings also go into Bosnian (`bs.json`)? If yes, do you provide the translations, or should I translate and you review?
- **Q6** Search placeholder: design "Search a program or university" vs current i18n "Search a program…" — which wins?
- **Q10** Heading wording: desktop "Popular fields" vs mobile/i18n "Popular programs". Which is canonical? And how should the five design subtitles ("Design, languages, history", "Law, politics, psychology", "Medicine, dentistry, nursing", "Finance, management, marketing", plus one missing) map onto the existing Engineering / Economics / Medicine / Law / Psychology order? What are the real 2-line card titles (design shows "FIRST LINE / SECOND LINE")?
- **Q13** Footer links: keep the desktop 15/400 `#c9cba3` / mobile 15/700 `#ffe1a8` split, or unify?
- **Q17** The eyebrow pill "Sarajevo · Public & private" is not on the mobile board — add it on mobile too, or desktop only?

### Structure & behaviour
- **Q4** Header: switch to 1px `#c9cba3` bottom border and drop the current shadow (design is flat) — confirm, since it affects every page.
- **Q5** Mobile Account and Menu buttons: what should they open (existing drawer/route, or inert placeholders for now)?
- **Q7** Buttons are 700 weight in the design, `font-medium` in `Button.tsx` — change globally to bold?
- **Q8** Confirm CTA targets `/quiz` and `/compare` (from `heroHrefs`). If those routes don't exist yet, should the CTAs be disabled or point to placeholders?
- **Q11** "How it works": heading above or below the cards, cards in 1→2→3 order (design stacks 3→2→1), and should each card link somewhere?
- **Q12** Beta survey: what is the real URL (external form or `/beta-survey` route)?
- **Q14** Which of these routes already exist so I can use TanStack `Link` instead of `<a>`: `/universities`, `/programs`, `/compare`, `/quiz`, `/login`, `/signup`, `/ask-a-student`, `/for-alumni`, `/privacy`, `/terms`, `/cookies`?
- **Q15** Tablet (768–1023) is undesigned — desktop layout scaled, or the mobile single-column stack?

### Technical / component decisions
- **Q2 `[BLOCKING]`** Confirm switching `--font-sans` from Roboto to DM Sans site-wide, and: are Fraunces/DM Sans already loaded somewhere (self-hosted in `public/` vs CDN)?
- **Q3 `[BLOCKING]`** The comparison preview exists only on the desktop board. Hide it entirely on mobile, show a simplified version, or show the full card below the mobile hero? Also confirm the desktop section order (comparison + popular before how-it-works) is intended for mobile too.
- **Q9** The comparison card sample data ("Software Engineering", 5,200/6,000/Budget or 2,200 BAM, etc.) — build it as static sample data now and wire real data later?
- **Q16** Replace `MobileHomepageLightHero` with one responsive `Hero`, or keep it and add a desktop hero next to it?
- **Q18** `ProgramCard` (8/24 radii + shadow) does not exactly match the design's mirrored-corner bordered card. Should I adjust `ProgramCard` to match, or create a new `FieldCard` for this section?

---

## 10. Definition of done

The homepage is complete when, at 390px and 1440px in both light and dark mode, every section from §2.3 renders with the design's copy, spacing, colours, and typography; every interactive element works or is explicitly flagged as pending; `npm run check` and `npm run build` pass; and §11 records every question asked, the answer received, and any deviation.

---

## 11. Answer log & deviations

> The implementing AI model fills this in before writing code (see §0, Steps 2–4).

### Answers
| ID | Question | Answer | Applied in |
|---|---|---|---|
| Q1 | Bosnian strings? | Yes — translations written by the AI, approved by the user | `content/i18n/bs.json` |
| Q2 | Switch sans to DM Sans? | **No — keep Roboto** | `global.css` (`--font-sans` unchanged) |
| Q3 | Comparison preview on mobile? | The compact phone preview is superseded. Hide below 768px, use the compact preview at 768–1023px and show the full table from 1024px. | `ComparisonPreview.tsx` |
| Q4 | Flat header? | Yes — 1px `#c9cba3` bottom border, no shadow | `Header.tsx` |
| Q5 | Mobile Account/Menu behaviour? | Menu opens the navigation dialog. Account still uses its optional callback. | `Header.tsx` |
| Q6 | Search placeholder wording? | Design wording: "Search a program or university" | `en.json` `home.hero.searchPlaceholder` |
| Q7 | Button label weight? | Bold (700) | `Button.tsx` |
| Q8 | CTA targets? | `/quiz` and `/compare` as plain anchors | `src/data/hero.ts` |
| Q9 | Comparison data? | Static typed sample data now | `src/data/comparisonPreview.ts` |
| Q10 | Section heading? | "Popular programs" everywhere | `en.json` `home.popular.title` |
| Q11 | How it works order? | Heading above, steps 1 → 2 → 3, informational | `HowItWorks.tsx` |
| Q12 | Beta survey URL? | `/survey` | `en.json` `home.beta.href` |
| Q13 | Footer link style? | Keep desktop 15/400 / mobile 15/700 split | `Footer.tsx` |
| Q14 | Link type? | Homepage and footer use anchors. The menu uses TanStack links to the implemented routes. | all components |
| Q15 | Tablet layout? | Mobile single-column stack up to 1024px | all sections (`lg:` breakpoints) |
| Q16 | Hero component? | Replace `MobileHomepageLightHero` with one responsive `Hero.tsx` | `src/components/home/Hero.tsx` |
| Q17 | Eyebrow on mobile? | Desktop only (`hidden lg:inline-flex`) | `Hero.tsx` |
| Q18 | Card component? | Adjust existing `ProgramCard` / `SeeAllProgramsCard` | `src/components/programs/*` |

### Deviations
- **D1 — Fonts (Q2).** The design specifies DM Sans, but the user chose to keep Roboto. Typography sizes/weights follow the design; the family does not.
- **D2 — Comparison on mobile (Q3).** The original compact phone layout was superseded on 2026-12-05. On phones, Popular Programs follows the hero directly. Tablets retain the compact comparison and desktops show the full table (T5.8).
