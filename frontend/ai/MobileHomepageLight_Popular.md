# Mobile Homepage Light — Popular Programs — Build Instructions for Fable

> Historical homepage reference. These notes describe an earlier design or implementation. For current routes, stack, typography and checks, use the [frontend blueprint](blueprint.md) and [frontend agent guide](../AGENTS.md).

Source design: figma/Popular_fields.png in the repo root, also attached as image 1 / image 2 in the requesting conversation (they are identical).
Source SVG: user-pasted SVG in the requesting conversation, frame 390 x 620, viewBox 0 0 390 620. No Figma file URL or node-id was provided for this section — see Q1.
Scope: ONLY the Popular programs section on the mobile light homepage. Do not build the rest of the homepage, a Programs listing page, a program detail page, comparison, quiz, or a dark-mode version in this task.
Existing work to reuse, do not redo: Header from .ai/MobileHomepageLight_Header.md is already built in frontend/. Header is fixed, 64px high, max-w 1440px, and frontend/src/pages/index.astro already renders it with <main class='pt-16'>. This section goes inside that main.

## 0. Read first — project rules (.ai/AGENTS.md, non-negotiable)

- Stack: Astro + React islands (.tsx) + Tailwind CSS v4 + TypeScript strict, app code in frontend/. No Tailwind v3, no tailwind.config.js, Tailwind v4 is CSS-first via @theme in frontend/src/styles/global.css.
- TypeScript strict everywhere, no any. tsconfig already has strict, noUncheckedIndexedAccess and verbatimModuleSyntax — use import type for types.
- Mobile-first: must render cleanly at 360px, design target is 390px, minimum tap target 44 x 44px.
- Bilingual bs / en: NEVER hardcode user-facing strings in .astro or .tsx. Add every string to both frontend/content/i18n/bs.json and frontend/content/i18n/en.json. NOTE: frontend/content/i18n/ currently exists but is EMPTY — there are no bs.json / en.json files yet, and no i18n loader exists in frontend/src yet. See Q9 and Task 1.
- Shared types: AGENTS.md says shared/types.ts, but no shared/ folder and no types.ts exists anywhere in the repo yet. See Q10 — do not invent a location silently.
- Optional modules in frontend/src/config/modules.ts: that file does NOT exist yet and Popular Programs is a CORE catalog feature, not an optional module. Do not gate this section behind a module flag unless the user says so in Q11.
- Git: NEVER run git commit or git push.
- Before finishing: run npx tsc --noEmit (npm run check in frontend/) and npm run build in frontend/, then update ONLY the Dev 1 row in .ai/AGENTS.md section 4 and add one line to section 5.
- Do not run npm install yourself. If a package is missing, stop and tell the user the exact command from Install.md.

## 1. Design truth — do not invent values

Use only the values below, taken from the pasted SVG and the PNG. Anything not listed here goes in section 9, do not guess.

### 1.1 Frame and section layout
- Frame: 390px wide, 620px high total in the SVG export. The header (64px + 2px top rule in the export) is already built — this task is only the content below it, approx. y 82 to y 588 in SVG coordinates.
- Page background: #FFFAF0, existing token --color-bg.
- Section horizontal padding: 20px left and right, same as Header. Content width at 390px: 350px.
- Section top spacing: heading baseline area starts approx. 26px below the header bottom border (heading top approx. y 108 in the full-page screenshot including status area, approx. y 34-60 in the section-only PNG). Use pt-6 on the section as the working value and verify visually in Task 7 — if it differs by more than 2px from the PNG, flag it in Q2 rather than tuning silently.
- Heading to grid gap: approx. 20px.
- Grid: 2 columns, column gap 15px, row gap 16px. Column width at 390px: (350 - 15) / 2 = 167.5px, SVG cards are 165px wide (left column x 20-185, right column x 205-370). Use grid-cols-2 with gap-x-[15px] gap-y-4 and let the columns be fluid 1fr — do NOT fix card width to 165px, so 360px works.
- No section background change, no divider, no shadow on the section itself.

### 1.2 Heading — Popular programs
- Text (en placeholder from design): Popular programs. Bosnian text comes from i18n, see Q8.
- Font: Fraunces, existing token font-display, SemiBold 600. This is the same display font as the Logo wordmark.
- Size in SVG: glyphs approx. 28-30px high, path spans approx. x 37 to y 60 in the section PNG. Working value: text-[28px] leading-tight. Verify in Task 7.
- Colour: #472D30, existing token --color-text / Tailwind class text-text.
- Alignment: left, no wrap at 360px or 390px, no link, no icon next to it.
- Semantics: this is a section heading. Use h2 if the homepage will have an h1 above it (hero), h1 only if Q3 says this is the first heading on the page. Default: h2.

### 1.3 Colours — Tailwind v4 tokens
Existing tokens in frontend/src/styles/global.css, REUSE, do not redefine:
- --color-bg: #FFFAF0 — page / section background
- --color-text: #472D30 — heading, card titles, card border, icons
- --color-muted: #723D46 — card description text
- --color-alt: #FFE1A8 — header menu button only, NOT used in this section
- --color-icon: #1D1B20 — header icons only, NOT used in this section (program icons use --color-text on the chip, see 1.5)
- --color-shadow: rgb(0 0 0 / 0.20)
New token needed for this section, add to @theme in global.css:
- --color-accent: #C9CBA3 — icon chip background on white cards, and the full background of the See all programs card. Tailwind class generated: bg-accent, text-accent, border-accent.
Card colours:
- Program card background: white #FFFFFF. There is no existing --color-card token — either use Tailwind bg-white or add --color-card: #FFFFFF in the same @theme edit. Default: bg-white, note it in the PR / handoff, do not add a token for a standard white without asking (Q2).
- Program card border: 1px solid #472D30 (border-text). SVG stroke is 1px (0.5px coordinates each side).
- See all card background: #C9CBA3 (bg-accent), border: 1px solid #472D30 (same border-text), text #472D30.
- Drop shadow on every card: filter in SVG is feOffset dy 4, feGaussianBlur stdDeviation 4, black at 0.20 opacity for program cards and 0.15-0.20 for the See all card. Working Tailwind value: shadow-[0_4px_8px_rgba(0,0,0,0.20)]. Verify visually, do not stack a second shadow.

### 1.4 Program cards — geometry
From the SVG, 5 program cards, identical geometry:
- Card 1 Engineering: x 20, y 82, w 165, h 158 (SVG filter region y 78-240)
- Card 2 Economics: x 205, y 82, w 165, h 158
- Card 3 Medicine: x 20, y 256, w 165, h 158
- Card 4 Law: x 203-205, y 256, w 165-167, h 158 (SVG is 2px wider/off on this card — treat as a Figma export artefact, all cards MUST be equal in code)
- Card 5 Psychology: x 20, y 430, w 167, h 158
- Card 6 See all: x 205, y 430, w 165, h 158 — see 1.6
- Card height in code: do not hard-fix height if content can grow with real descriptions (see Q5). Working value: min-h-[158px]. All cards in a row must be equal height (grid stretch).
- Card padding: 16px top/left/right inside the card (icon chip at x +16, y +17 relative to card), 16px bottom minimum. Description sits lower with a large empty gap in the design (see 1.5) — use flex flex-col, icon+title block at top, description pushed down with mt-auto / a spacer, NOT a fixed margin that breaks with longer text. Working structure: padding p-4, description block with mt-auto and pt-6.
- Corner radius — ASYMMETRIC, this is a defining detail, do not use a uniform rounded-2xl:
  - White program cards, left column: top-left 8px, top-right 24px, bottom-left 24px, bottom-right 8px in effect from the SVG path (straight corner starts, large arcs on the diagonal corners). Right column cards are mirrored: top-left 24px, top-right 8px, bottom-left 8px, bottom-right 24px.
  - In Tailwind v4 arbitrary form, left column: rounded-tl-[8px] rounded-tr-[24px] rounded-bl-[24px] rounded-br-[8px]. Right column: rounded-tl-[24px] rounded-tr-[8px] rounded-bl-[8px] rounded-br-[24px].
  - Because mirroring depends on column, ProgramCard needs a prop variant: 'a' | 'b' (or mirrored: boolean) set by grid position (index % 2), never by program name.
  - If Q4 says the mirroring is unintentional, simplify to one radius set for all cards — do not decide this yourself.
- Whole card interactivity: design gives no hover / arrow / button inside the card. Default assumption to confirm in Q6: the whole card is one link (<a>) to that program / program-list filter, min tap height is already satisfied by the card itself. Do not add a button inside a link.

### 1.5 Program card content
Order top to bottom, left aligned:
1. Header row: icon chip + title, flex row, items-center, gap 10px (chip at card x+16, title starts at card x+80 approx. in SVG for Engineering because title text is vectorised wide — in live text use gap-[10px] and let text flow; do NOT copy the SVG text x positions, they include vectorised Roboto glyph widths).
   - Icon chip: 34 x 34px, bg-accent #C9CBA3, border-radius 12px (SVG rect rx 12), shrink-0.
   - Icon inside chip: code / chevrons icon << >> in the design for ALL five programs — two chevron strokes, 24 x 24 viewBox logic, stroke #472D30, stroke-width 2, round caps/joins, approx. 15 x 7px drawn inside the chip centred. This is IconCode in section 4. It is almost certainly a placeholder — see Q7, every program probably needs its own icon.
   - Title: e.g. Engineering, Economics, Medicine, Law, Psychology. Font: Roboto, existing token font-sans (NOTE: global.css --font-sans is Roboto, NOT DM Sans — the Header spec was overridden to Roboto, follow the code, not the old Header markdown). Weight 700 / bold in the SVG vector text, size approx. 15-16px. Working value: text-[15px] font-bold leading-tight text-text. One line in the design, but must wrap to 2 lines gracefully for Bosnian names without breaking the chip row (items-start on wrap is not in the design — keep items-center and verify).
2. Description: placeholder text in ALL cards, verbatim in the design: Short description of programs (wraps to 2 lines: Short description of / programs). Colour #723D46 (text-muted), font-sans, regular 400, size approx. 13-14px, line-height approx. 1.35. Working value: text-[13px] leading-snug. Real text comes from data + i18n — see Q5. Do NOT ship the placeholder sentence as final content in both languages without the user confirming it.
   - Position: in the design it sits in the lower third of the card, with a large empty gap under the title row. Reproduce with the flex / mt-auto structure in 1.4, not with empty divs or <br>.

### 1.6 See all programs card (6th grid cell)
- Same size, border, shadow and mirrored radius as a right-column program card (variant b).
- Background: bg-accent #C9CBA3, no white, no chip.
- Content centred horizontally and vertically, flex flex-col items-center justify-center gap-3, text-center, padding p-4:
  1. Grid icon: 4 small rounded squares in a 2 x 2 grid, stroke #472D30, stroke-width 2, each square approx. 7 x 7px with 4px gap, total icon approx. 22 x 22px. This is IconGrid in section 4.
  2. Label: See all programs — font-sans, bold, approx. 16-17px, text-text, UNDERLINED in the design (SVG has separate underline rects under See / all / programs at y 534, approx. 1px). Use underline underline-offset-4 decoration-1, or border-b if the underline gap does not match. Do not remove the underline — it signals a link.
- Semantics: one link, default href /programs — confirm in Q6. Whole card is the tap target.
- It is NOT a program card: do not render it through ProgramCard with fake data. It is its own component (section 4.3) rendered as the last grid child by PopularPrograms.

### 1.7 Structure from the SVG
- Frame 390 x 620
  - Background rect #FFFAF0
  - Header text Popular programs (vectorised Fraunces paths, fill #472D30)
  - Card group filter0: Engineering — white card, chip, IconCode, title, description (muted #723D46)
  - Card group filter1: Economics — same
  - Card group filter2: Medicine — same
  - Card group filter3: Law — same
  - Card group filter4: Psychology — same
  - Card group filter5: See all programs — accent card, IconGrid group filter6, underlined label group filter7
- Programs in design order, row-major: Engineering, Economics, Medicine, Law, Psychology, See all. Data order must follow this until Q5 / Q8 gives a real order.

## 2. Tech stack and existing setup — verify, do not reinstall

- frontend/package.json exists, name kudadalje-frontend, scripts: dev / build / preview / check (tsc --noEmit). Dependencies are installed (frontend/node_modules and frontend/dist exist, Header build passes per AGENTS.md).
- frontend/astro.config.mjs already has @astrojs/react and @tailwindcss/vite — do not change it for this task.
- frontend/src/layouts/BaseLayout.astro already loads Fraunces 600 (SOFT 0, WONK 1) and Roboto 400 from Google Fonts and imports global.css. NOTE: Roboto 700 (bold, used by card titles) and Roboto 500 are NOT in that Google Fonts URL — card titles need weight 700. See Q9 / Task 1: either extend the font link to Roboto wght 400;700 or accept faux-bold. Do not silently ship faux-bold.
- Fraunces variation settings for the heading: reuse the Logo pattern — style fontVariationSettings SOFT 0, WONK 1 — only if Q2 confirms the heading uses the same axis settings as the wordmark.
- This section is static content. Default: build it as an Astro component with NO client JS (no island) if cards are plain links — that is faster and matches Astro best practice. Make it a React island (PopularPrograms.tsx with client:load / client:visible) ONLY if Q6 adds interaction (e.g. expand, filter, carousel). The component shapes in section 4 are written as .tsx so they work either way; if the answer is static-only, Fable may implement the same components as .astro with identical props — say which was chosen in the handoff log. Do not make the whole page an island.
- No API call in this task. Programs data is a local typed array / content JSON for now (Task 3), shaped so the future Catalog API (Dev 2) can replace it without changing the components. Do not fetch from Fastify.

## 3. Directory tree — create exactly this, inside frontend/

```
frontend/
  content/
    i18n/
      bs.json                 (create if missing — it is missing now)
      en.json                 (create if missing — it is missing now)
  src/
    styles/
      global.css              (EDIT: add --color-accent only)
    layouts/
      BaseLayout.astro        (EDIT only if Q9 font answer requires it)
    components/
      home/
        PopularPrograms.tsx   (or .astro per section 2 decision)
      programs/
        ProgramCard.tsx
        SeeAllProgramsCard.tsx
      ui/
        SectionHeading.tsx
        IconButton.tsx        (EXISTS — do not recreate, not used here by default)
      icons/
        IconCode.tsx
        IconGrid.tsx
        IconMoon.tsx / IconSun.tsx / IconMenu.tsx  (EXIST — do not touch)
    data/
      popularPrograms.ts      (typed local data, Task 3 — location subject to Q10)
    pages/
      index.astro             (EDIT: render PopularPrograms inside existing <main class='pt-16'>)
```
Notes:
- src/components/programs/ is the reusable home for catalog cards — ProgramCard will be reused on the future Programs page, so no homepage-only hacks, no hardcoded program names inside it.
- src/components/home/ holds homepage section compositions only.
- Do not put this section code directly in index.astro, do not put icons in public/, do not copy any SVG path data for TEXT from the pasted SVG (all title / description text in the SVG is vectorised glyph paths — retype it as real text from section 1).
- The only SVG paths to reuse from the pasted SVG are the two icons: the chevron pair (chip icon) and the 2x2 squares (See all icon). Recreate them cleanly as in section 4.4, do not paste the whole SVG file into the project.

## 4. Reusable components and props

All components: TypeScript, default export, props type declared above the component (follow Logo.tsx / IconButton.tsx style in the codebase), className optional prop only where listed, colours ONLY via tokens (bg-bg, bg-accent, text-text, text-muted, border-text, bg-white), no hardcoded hex in .tsx, no inline style except fontVariationSettings.

### 4.1 SectionHeading — src/components/ui/SectionHeading.tsx
- Props: title: string (already translated, passed in), as?: 'h1' | 'h2' (default 'h2'), className?: string
- Renders: font-display font-semibold text-[28px] leading-tight text-text, Fraunces variation settings as in Logo.tsx.
- Generic: no Popular-specific text inside. Will be reused by every homepage section.

### 4.2 ProgramCard — src/components/programs/ProgramCard.tsx
- Props: program: ProgramSummary (type from Task 3), variant: 'a' | 'b', className?: string
  ProgramSummary fields (minimum): id: string, slug: string, title: string, description: string, href: string, icon?: ReactNode or iconId: string — final shape per Q10.
- Root: <a href={program.href}> if Q6 confirms link behaviour, otherwise <article>. Classes: group flex min-h-[158px] flex-col bg-white border border-text p-4, shadow from 1.3, radius classes from variant per 1.4, focus-visible outline 2px outline-text outline-offset-2 (same pattern as IconButton / Logo), hover: subtle shadow deepen or brightness only — no layout shift, no scale on the card.
- Inside: header row (chip + title) then description <p> with mt-auto pt-6 text-muted text-[13px] leading-snug.
- Chip: span aria-hidden, flex size-[34px] shrink-0 items-center justify-center rounded-xl bg-accent text-text, icon inside at size-5 approx.
- Accessibility: title is the accessible name — use a heading element inside only if heading order stays valid (default: <span> styled as title inside a link, no extra heading). Icon is aria-hidden. Description readable by screen readers (no aria-hidden, no line-clamp unless Q5 approves truncation).
- No any, no optional chaining hiding missing data — if title or href is missing the type must fail at compile time.

### 4.3 SeeAllProgramsCard — src/components/programs/SeeAllProgramsCard.tsx
- Props: label: string (translated), href: string (default '/programs'), className?: string
- Root: <a>, same geometry / border / shadow / variant-b radius as ProgramCard, bg-accent, flex flex-col items-center justify-center gap-3 p-4 text-center, focus-visible outline as ProgramCard.
- Inside: IconGrid aria-hidden, then label span font-sans font-bold text-[16px] text-text underline underline-offset-4.
- Min height must match ProgramCard in the same row (min-h-[158px]).

### 4.4 Icons — src/components/icons/IconCode.tsx, IconGrid.tsx
- Follow IconMenu.tsx exactly: type Props = { className?: string }, <svg viewBox='0 0 24 24' fill='none' aria-hidden='true' className={className}>, colour via currentColor / stroke='currentColor'.
- IconCode: two polyline chevrons — left chevron points left, right chevron points right, equivalent to the SVG paths M49.67 112.67 L45.5 116 L49.67 119.33 and mirrored, stroke-width 2, stroke-linecap round, stroke-linejoin round, no fill.
- IconGrid: four <rect> squares at (3,3) (14,3) (3,14) (14,14), width 7 height 7 rx 1.5, stroke currentColor stroke-width 2, no fill — matches SVG squares at 279.5/290.5, 483/494 in a 24 viewBox scaled down.
- One component per icon, no emoji, no icon library, no lucide-react unless Q7 approves it.

### 4.5 PopularPrograms — src/components/home/PopularPrograms.tsx
- Props: programs: ProgramSummary[] (exactly the items to show, component does not slice — slicing / popularity order is data's job, or pass limit if Q5 says so), heading: string, seeAllLabel: string, seeAllHref: string, locale strings are resolved by the caller / page, NOT imported inside the component if an i18n loader does not exist yet (Q9).
- Root: <section aria-labelledby> with an id on the SectionHeading, class bg-bg px-5 pt-6, inner wrapper mx-auto w-full max-w-[1440px] (same cap as Header inner) — at mobile this changes nothing, it future-proofs desktop per Q12.
- Grid: <ul> with <li> per card for semantics if cards are links list, or plain <div> grid — pick one and be consistent; default: div grid grid-cols-2 gap-x-[15px] gap-y-4. Render ProgramCard with variant index % 2 === 0 ? 'a' : 'b', then SeeAllProgramsCard last.
- Empty / odd states: if programs.length is 5 the See all card fills cell 6 (the design case). If Q5 returns a different count, do NOT force See all into a half-empty row without asking — handle 0 programs by rendering heading + See all only, and say so.
- This component composition must work with 360px: titles and Bosnian descriptions wrap, cards grow, grid rows stay equal height per row.

### 4.6 Page wiring — frontend/src/pages/index.astro
- Keep existing Header island and <main class='pt-16'> (pt-16 offsets the fixed header — do not remove it).
- Inside main, render PopularPrograms with the data from Task 3 and strings from the i18n files for the current locale. Locale source: BaseLayout html lang is currently hardcoded en — do not build a locale switcher in this task (Q8 / Q9).
- No other homepage sections in this task.

## 5. Tasks and subtasks

### Task 0 — Pre-flight, STOP and verify
- 0.1 Ask all questions in section 9 in one message and WAIT. Do not start Task 1-7 until the user answers or says use the defaults in brackets.
- 0.2 Verify the existing build still passes before touching anything: in frontend/ run npm run check and npm run build. If it already fails, report it, do not fix Header code in this task.
- 0.3 Confirm global.css tokens, BaseLayout font link and index.astro match section 2. If they differ from this spec, list the difference instead of overwriting.
- Acceptance: questions answered / defaults confirmed, baseline build green.

### Task 1 — Tokens, fonts and i18n keys
- 1.1 Add --color-accent: #C9CBA3 to @theme in frontend/src/styles/global.css, with a comment referencing this spec. Change no existing token value.
- 1.2 Fonts per Q9: if approved, extend the BaseLayout Google Fonts link to include Roboto 700 (family=Roboto:wght@400;700). Keep Fraunces as is. Verify card titles render real bold, not faux-bold.
- 1.3 i18n: create frontend/content/i18n/en.json and bs.json if missing, with at minimum these keys (nesting style per Q9 — flat default below): home.popular.title, home.popular.seeAll, and one title + description key per program OR program strings live with the data in Task 3 — Q5/Q9 decides, do not put program strings in BOTH places. Example en values: Popular programs / See all programs / Engineering / Economics / Medicine / Law / Psychology. bs values MUST come from the user / Dev 3 (Q8) — do not machine-guess formal Bosnian terms and ship them silently; placeholder bs values must be marked TODO in the handoff.
- 1.4 If no i18n loader exists and Q9 says build the minimum: add a tiny typed helper (e.g. frontend/src/i18n.ts) that imports both JSONs and exports t(locale, key) with the locale type 'bs' | 'en'. Keep it minimal, no i18n library install.
- Acceptance: bg-accent class generates, both JSON files parse, every key used in code exists in BOTH files.

### Task 2 — Icons and UI primitives
- 2.1 Create IconCode.tsx and IconGrid.tsx per 4.4.
- 2.2 Create SectionHeading.tsx per 4.1.
- 2.3 Render both icons standalone at 24px in a throwaway check (dev page area or story in index temporarily, removed before delivery) and compare to the PNG chips.
- Acceptance: icons match the PNG at chip size, colour follows currentColor (text-text), no hardcoded hex in the icon files except none.

### Task 3 — Program data (typed, replaceable)
- 3.1 Define ProgramSummary type in the location Q10 decides (default if no answer and no shared/ exists: frontend/src/data/popularPrograms.ts exports the type AND the data — do not create a repo-root shared/ folder unilaterally, AGENTS.md says shared/types.ts but the frontend-only codebase has no precedent for it; flag the conflict in the handoff).
- 3.2 Data array in design order: engineering, economics, medicine, law, psychology. Fields: id, slug, href (default pattern /programs/<slug> per Q6), title and description resolved from i18n, iconId default 'code' for all per Q7.
- 3.3 Descriptions: use real descriptions from the user / content JSONs if Q5 provides them, otherwise keep the design placeholder text as an i18n value clearly marked as placeholder in the handoff — never invent marketing copy for real study programs.
- Acceptance: tsc passes with no any, data renders 5 items, changing the array order changes the grid order and the radius variant follows position, not program.

### Task 4 — ProgramCard and SeeAllProgramsCard
- 4.1 Build ProgramCard per 4.2, both radius variants.
- 4.2 Build SeeAllProgramsCard per 4.3.
- 4.3 Check at 390px with placeholder text first: chip 34px / radius 12px, card min-height 158px, border, shadow, description in the lower third.
- Acceptance: side-by-side screenshot vs PNG — radius mirroring, chip colour and description colour match; keyboard focus is visible on a card.

### Task 5 — PopularPrograms section and page integration
- 5.1 Build PopularPrograms per 4.5.
- 5.2 Wire into frontend/src/pages/index.astro per 4.6, inside the existing main, below the fixed header.
- 5.3 Confirm heading hierarchy and section aria-labelledby, and that Header is rendered exactly once.
- Acceptance: localhost homepage shows header + Popular programs + 5 cards + See all card, nothing else new.

### Task 6 — Content and language pass
- 6.1 Swap placeholder strings for the approved en / bs strings from Q5 / Q8. Check Bosnian titles (likely longer) wrap without overflowing the chip row or the 360px grid.
- 6.2 No hardcoded string remains in PopularPrograms.tsx, ProgramCard.tsx or SeeAllProgramsCard.tsx — grep for the English strings in src/ to prove it.
- Acceptance: switching the locale value used by index.astro changes ALL section text including See all.

### Task 7 — Responsive, visual and build QA
- 7.1 Test 390px first, then 360px and 768px and 1440px. At 360px: no horizontal scroll, grid gap and padding still 15-20px, titles do not clip. Above 390px: behaviour per Q12 only (default until answered: same 2-column grid inside the 1440px cap — flag that this looks stretched on desktop, do not invent a desktop grid).
- 7.2 Screenshot localhost at 390px next to figma/Popular_fields.png. List every difference over 2px (heading size, card height, chip size, description position, underline) and fix or report it.
- 7.3 Keyboard / a11y: Tab reaches each card link and the See all link in reading order, focus outline visible on accent and white backgrounds, screen reader announces title + description once per card. Tap targets: whole cards, all above 44px.
- 7.4 Run npm run check (tsc --noEmit) and npm run build in frontend/. Fix all errors / warnings from this section. Grep src/ and public/ for figma.com — there must be none.
- 7.5 Update .ai/AGENTS.md: ONLY the Dev 1 row in section 4 and one new line at the top of section 5, format matching existing entries, noting the Popular Programs build, branch, and tsc + build status.
- Acceptance: build green, 390px screenshot matches the design within 2px on the checked values, no console errors.

## 6. Assets

- No downloadable Figma assets were provided for this section (no figma.com URL, no node-id, no expiring asset links — unlike the Header task). Do NOT invent Figma API URLs and do NOT hotlink anything.
- Reference files already in the repo: figma/Popular_fields.png (design screenshot). The full SVG source is in the requesting conversation — if Fable does not have that conversation, the PNG + section 1 of this file are sufficient; the only path data needed (the two icons) is fully described in 4.4.
- Fonts are already loaded by BaseLayout (subject to Task 1.2). No new image files, no program photos — the design has none. Do not add stock photos to the cards.
- If the user later provides the Figma link / node-id (Q1), re-check section 1 values against get_design_context before coding and update this file first if any value differs.

## 7. Do NOT do

- Do not build a Programs page, program detail, comparison, quiz, search or filter in this task.
- Do not build a dark-mode version of this section (global.css has only a placeholder dark palette).
- Do not use uniform border-radius on the cards, do not drop the See all underline, do not give every card a different invented colour.
- Do not hardcode English or Bosnian strings in components, do not hardcode hex colours in .tsx, do not use inline styles except fontVariationSettings.
- Do not add lucide-react, shadcn, an i18n library, or any new dependency without approval in section 9 answers.
- Do not fetch program data from an API / Fastify in this task, do not add client JS / an island if Q6 keeps the section static.
- Do not modify Header components, do not re-scaffold the project, do not commit or push.
- Do not ship the placeholder description Short description of programs as if it were real content without flagging it.

## 8. Definition of done

- Section matches figma/Popular_fields.png at 390px: cream background, Fraunces heading, 2-column grid, 5 white mirrored-radius cards with sage chips, sage See all card with grid icon and underlined label, muted descriptions in the lower third.
- All components in section 4 exist, are typed and reusable, and PopularPrograms composes them — no program name or string hardcoded in a card component.
- Strings exist in both frontend/content/i18n/bs.json and en.json; tokens: only --color-accent was added.
- npm run check and npm run build pass in frontend/, no figma.com URL in src/ or public/, no console errors.
- .ai/AGENTS.md Dev 1 row + one section-5 line updated. Open questions / placeholders (descriptions, bs translations, icons) are listed in the handoff, not hidden.

## 9. STOP — Questions Fable must ask the user before writing code

Fable: ask ALL of these in one message and wait. Do not start Task 1 to Task 7 until the user answers, or says use the defaults in brackets. Copy this list when asking. If the user corrects any value in section 1 (colour, size, radius, order), fix section 1 in this file first, then code.

- Q1 Figma source: can you share the Figma file URL + node-id for this Popular programs section (like the Header 90:1056 link)? The PNG + pasted SVG were enough to extract the values in section 1, but a node link lets Fable verify them. [Default: proceed from this file + figma/Popular_fields.svg + figma/Popular_fields.png]
- Q2 Token / typography details: (a) add --color-accent #C9CBA3 to @theme — ok? (b) card background as bg-white or add --color-card token? (c) heading 28px Fraunces SemiBold with SOFT 0 / WONK 1 like the logo — ok? (d) section top padding pt-6 (24px) — ok? [Default: yes, bg-white, yes, yes]
- Q3 Heading level: is there a hero with an h1 above this section on the final homepage, making this an h2? [Default: h2]
- Q4 Card corners: the asymmetric / mirrored corner radius (8px + 24px diagonal) — intentional brand detail to keep per column, or a Figma artefact to simplify to one uniform radius for all cards? If uniform, which value? [Default: keep mirrored, as designed]
- Q5 Program data and descriptions: (a) are these the real 5 popular programs and in this order — Engineering, Economics, Medicine, Law, Psychology? (b) where do real short descriptions come from — you provide them, Dev 3 content JSONs, or keep the placeholder for now? (c) how long may a description be — 2 lines max at 390px, truncate or let the card grow? (d) is Popular a fixed editorial list or should it later come from the Catalog API by popularity? [Default: fixed 5 in design order, placeholder descriptions flagged as TODO, cards grow, no truncation, static data shaped for a later API]
- Q6 Links and interaction: (a) whole card clickable — to /programs/<slug>, to a filtered programs list, or not a link yet? (b) See all programs href — /programs? (c) any hover / press behaviour beyond the focus outline? (d) static Astro (no JS) ok, or do you need a React island for future interaction? [Default: whole-card links to /programs/<slug>, See all to /programs, focus outline only, static — components as .astro is acceptable and Fable states its choice]
- Q7 Icons: all 5 programs share the code << >> icon in the design — is that a placeholder? Do you want a distinct icon per program (e.g. gear / chart / medical cross / scales / brain), drawn as inline SVGs in src/components/icons/, from an icon set you provide, or keep IconCode for all for now? [Default: keep IconCode for all, iconId field in data so each program can get its own icon later without component changes]
- Q8 Bosnian strings: provide the bs translations for the heading, See all, and the 5 program names (e.g. Popularni programi / Pogledaj sve programe — confirm exact wording, do not let Fable guess). Also: official program names in bs may differ from en faculty names — which source is correct? [Default: Fable uses your bs strings verbatim; until provided, bs.json gets the en values marked TODO and the handoff says so]
- Q9 i18n and fonts mechanics: frontend/content/i18n/ is currently empty and there is no i18n loader. (a) Should Fable create bs.json / en.json + the minimal typed helper in Task 1.4, or is Dev 3 delivering the i18n setup on feat/content-seed first? (b) Key style: nested (home.popular.title) as in Task 1.3 — ok? (c) Extend the Google Fonts link with Roboto 700 for card titles — ok? [Default: Fable creates both JSONs + minimal helper, nested keys, yes extend fonts]
- Q10 Shared types location: AGENTS.md says shared/types.ts but no shared/ folder exists. Where should ProgramSummary live — new repo-root shared/types.ts (and how does frontend import it), or frontend/src/data/popularPrograms.ts for now? [Default: frontend/src/data/ for now, conflict flagged, move to shared/ when Dev 2 creates it]
- Q11 Data source file: should the program list also exist as content JSON (e.g. frontend/content/programs.json, Dev 3 territory) with .ts only holding types, or is a typed .ts data file enough for this task? Is Popular Programs ever gated by frontend/src/config/modules.ts (which does not exist yet)? [Default: typed .ts data file only, not an optional module, no flag]
- Q12 Wider screens: design is 390px only. At 768px / desktop, keep 2 columns stretched inside the 1440px cap, go to 3 columns (one row of 3 + one row of 3 with See all), or keep the section at a max mobile-like width? At what breakpoint? [Default: 2 columns at all widths inside the 1440px cap for this task, desktop grid is a separate task — note this will look stretched on desktop]

How the user should answer: copy Q1 to Q12, one short answer per line, e.g. Q1 no link, use the file / Q4 keep mirrored / Q5 placeholder for now / Q6 static, /programs/<slug>. Anything marked wrong in section 1 must be corrected in the same reply.

---
Questions / missing-info prompt for the requesting user (from the author of this file, not for Fable):
If any answer above is unknown, reply with the Q numbers you can answer and write 'default' for the rest. The three answers that change the build the most are Q5 (real descriptions + source), Q7 (one icon or five) and Q8 (exact Bosnian strings). Without Q8, Fable can build everything but cannot finish the bilingual requirement in AGENTS.md.
