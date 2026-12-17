# Homepage FAQ — Implementation Explained

> Historical homepage reference. These notes describe an earlier design or implementation. For current routes, stack, typography and checks, use the [frontend blueprint](blueprint.md) and [frontend agent guide](../AGENTS.md).

This document explains **how the Penpot homepage design was turned into code** in `frontend/`.
It is a companion to the implementation spec `ai/Homepage_FAQ.md`: the spec says *what* to build,
this file explains *what was actually built, how, and why*.

> **Design source:** Penpot file `7d5e2cb5-c062-80eb-8009-091900919112`, page
> `913b07b5-58b7-80a6-8009-0918b6c91086`, board `a9ede85f-ba58-5d29-9824-2726cf1d682e`
> (desktop 1440 + mobile 390, light + dark).

---

## 1. The process we followed

The spec prescribes a four-step protocol, and it was followed literally:

1. **Read everything first.** All tasks T1–T12 and the existing components
   (`Header`, `Logo`, `ThemeSwitcher`, `MenuButton`, `ProgramCard`, `SeeAllProgramsCard`,
   `Button`, `SearchPill`, `IconButton`, `SectionHeading`, `src/lib/i18n.ts`,
   `content/i18n/*.json`, `src/styles/global.css`) were read before any edit.
2. **Ask the open questions** from §9 of the spec as a single numbered batch, grouped by area.
3. **Fold the answers back in.** Every answer was written into §11 of `ai/Homepage_FAQ.md`
   (answer log + deviations), and the code follows the answers where they override the spec.
4. **Implement in dependency order** — tokens → primitives → sections → page composition →
   dark mode → i18n/a11y/responsive → QA (`tsc`, `vite build`, lint).

### The answers that shaped the result

| ID | Decision | Effect on the code |
|---|---|---|
| Q1 | Bosnian translations approved | `content/i18n/bs.json` fully populated (not just English fallbacks) |
| Q2 | **Keep Roboto** (deviation D1) | `--font-sans` unchanged; only sizes/weights follow the design |
| Q3 | Compact comparison on tablet | `CompactTable` (2 columns) + `FullTable` (3 columns, `lg:`) |
| Q4 | Flat header | 1px `border-sage` bottom border, shadow removed |
| Q5 | Mobile actions | Menu opens the navigation dialog. Account has an optional callback. |
| Q6 | Design search wording | "Search a program or university" |
| Q7 | Bold button labels | `font-bold` in `Button.tsx` |
| Q8 / Q14 | `/quiz`, `/compare`, plain `<a>` | Homepage CTAs use anchors. The mobile menu uses TanStack links. |
| Q9 | Static sample comparison data | Typed model in `src/data/comparisonPreview.ts` |
| Q10 | "Popular programs" everywhere | Single heading, mobile and desktop |
| Q11 | Steps 1 → 2 → 3, heading above | `<ol>` in numeric order |
| Q12 | Survey at `/survey` | `home.beta.href` |
| Q13 | Footer link style split | 15/700 `alt` on mobile, 15/400 footer-text on desktop |
| Q15 | Tablet = mobile stack | Desktop navigation starts at 1024px |
| Q16 | One responsive hero | `MobileHomepageLightHero.tsx` deleted |
| Q17 | Eyebrow desktop-only | `hidden lg:inline-flex` |
| Q18 | Adjust existing cards | `ProgramCard` / `SeeAllProgramsCard` restyled |

---

## 2. Design tokens and theming — `src/styles/global.css`

All colours live in the Tailwind v4 `@theme` block, so components only ever use utility
classes (`bg-bg`, `text-muted`, `border-sage`, …). No component contains a raw hex value.

### 2.1 Light palette (added / confirmed)

| Token | Value | Where it is used |
|---|---|---|
| `--color-bg` | `#fffaf0` | Page, header, hero, popular, comparison section |
| `--color-text` | `#472d30` | Headings, primary text, card borders, mobile divider |
| `--color-muted` | `#723d46` | Body copy, primary button bg, sign-up button |
| `--color-alt` | `#ffe1a8` | Eyebrow pill, chip, search/account buttons, beta banner, column cells |
| `--color-sage` | `#c9cba3` | How-it-works bg, icon tiles, cell borders, "All programs" tile |
| `--color-surface` | `#ffffff` | Cards, search field, comparison card |
| `--color-accent` | `#e26d5c` | Step number badges |
| `--color-icon` | `#1d1b20` | Icon glyphs |
| `--color-shadow` | `rgb(0 0 0 / 0.2)` | Existing card shadow token |

### 2.2 Three new "pair" tokens

A few spots need colours that *invert* between themes but cannot be expressed as one of the
existing tokens (for example the sign-up button is `muted` on `alt` in light mode but must stay
readable in dark mode, and the footer must never be the same colour as the page). Three small
semantic tokens were therefore introduced:

| Token | Light | Dark | Purpose |
|---|---|---|---|
| `--color-on-muted` | `#ffe1a8` | `#fffaf0` | Text drawn on top of `--color-muted` (sign-up button) |
| `--color-footer-bg` | `#472d30` | `#723d46` | Footer surface — dark brown in light mode, lighter brown in dark mode |
| `--color-footer-text` | `#c9cba3` | `#ffe1a8` | Footer copy and links |

### 2.3 Dark mode

The spec's dark column is implemented in a single `:root.dark { … }` block that re-declares the
tokens. Two details matter:

- **Why `:root.dark` and not `.dark`?** Tailwind v4 emits theme variables on `:root`. A bare
  `.dark` selector has the same specificity but appears *earlier* in the cascade order for
  `@theme` variables, so it could lose. `:root.dark` (specificity 0-1-1) always wins.
- **No `dark:` variants in components.** Because the tokens swap, `bg-bg` becomes `#472d30`
  automatically in dark mode. Components stay theme-agnostic and there is exactly one place to
  maintain a palette.

**No flash on first paint.** `index.html` contains a tiny inline script *before* the app bundle
that reads `localStorage["kudadalje-theme"]` and adds `class="dark"` to `<html>` if needed.
The theme helper uses the same key (`kudadalje-theme`), so the stored preference is honoured
immediately instead of after React hydrates.

### 2.4 Fonts

- Display: **Fraunces 600** (`--font-display`), always rendered with
  `fontVariationSettings: "'SOFT' 0, 'WONK' 1"` — the playful soft/wonky axes the design uses.
- UI/body: **Roboto** (`--font-sans`), per the user's answer (Q2). Weights used: 400, 700.
- Fonts are loaded through the existing Google Fonts `<link>` in `index.html`; nothing is
  self-hosted.

---

## 3. Layout primitives — `src/components/ui/`

### `Container.tsx`
`mx-auto w-full max-w-300 px-5` — i.e. a **1200px** content column with a **20px** gutter on
every breakpoint, exactly as the design's inner container. It accepts `as` so it can render a
`div`, `header`, `footer` or `nav` without extra wrappers.

### `Section.tsx`
A `<section>` wrapper with:
- `padding`: `sm` 32px / `md` 56px / `lg` 64px / `xl` 72px / `none` (matches the section
  paddings in spec §2.3);
- `bg`: a token class name (`bg-bg`, `bg-sage`, …);
- `aria-labelledby` / `aria-label` pass-through so every section is announced with its heading.

### `SectionHeading.tsx`
The Fraunces `h2`. It now accepts an optional `id` and arbitrary `ReactNode` children, which lets
sections both render the heading and use `aria-labelledby` with the same element — no duplicated
heading IDs.

### `Button.tsx`
52px tall, full width, 12px radius, label at **16px / 700** (Q7), visible focus ring. Two variants
map to the design:
- `primary-dark` uses the primary button background, text and border tokens,
- `sage` uses the secondary button background, text and border tokens.

Both render an `<a>` because the CTAs navigate; both use plain `href` (Q8/Q14).

---

## 4. Section-by-section implementation

### 4.1 Header — `src/components/header/Header.tsx`

- **Fixed**, `z-50`, `bg-bg`, flat 1px `border-b border-sage` (Q4). Height **64px** on mobile,
  **72px** from `lg` (`h-16 lg:h-18`).
- **Desktop (≥1024px):** logo left → primary nav (Universities, Programs, Compare, Match quiz,
  each a 44px-tall 15/700 link) → theme, search, Log in and Sign up. The signup link uses `bg-alt text-text`.
- **Mobile.** The logo sits on the left, with 44×44 theme, account and menu buttons on the right.
  `MenuButton` opens a native dialog. Its `::backdrop` covers the viewport with a 16px blur.
  The `--color-menu-backdrop` token mixes 50% `--color-sage` with transparent in light mode
  and 50% `--color-bg` with transparent in dark mode.
- **Why `lg` and not `md`?** Tablet is undesigned (Q15), so the mobile single-column layout is
  kept up to 1024px.
- Labels come from `home.header.*`; `getPrimaryNav` / `getHeaderActions` live in
  `src/data/navigation.ts`, so the nav is data-driven and translatable.

The header reads its theme label from the dictionary and calls `toggleTheme()` in `src/lib/theme.ts`.

`Logo` gained a `tone` prop (`default` | `inverted`). The footer reuses the same component with
`tone="inverted"` instead of duplicating markup.

### 4.2 Hero — `src/components/home/Hero.tsx`

One component for both breakpoints (Q16), replacing `MobileHomepageLightHero.tsx`:

| Element | Mobile | Desktop (`lg`) |
|---|---|---|
| Eyebrow pill | hidden (Q17) | `inline-flex`, `bg-alt`, fully rounded, 13/700 |
| `h1` | 34px, centred, lh 1.18 | 56px, left, lh 1.107, `max-w-200` (800px) |
| Body | 14px, centred, `max-w-67.5` | 18px, left, `max-w-84` (336px) |
| Search | `SearchPill` (full width) | same control at the top of the CTA column |
| CTAs | stacked full width | stacked in the right half, 64px column gap |
| Divider | 2px `bg-text` full-bleed rule | hidden |

The layout is `lg:grid lg:grid-cols-2 lg:items-center lg:gap-16`. The hero is the only `<h1>` on
the page and is referenced by `aria-labelledby="hero-heading"`.

### 4.3 Comparison preview — `src/components/home/ComparisonPreview.tsx`

- **Data first:** `src/data/comparisonPreview.ts` defines the typed model
  (`ComparisonPreviewData` → `columns[]`, `rows[]` with optional `highlightIndex`) and builds it
  from translations. Copy is *not* inline in JSX, so replacing the sample with API data later
  means changing one function (Q9).
- **Desktop:** 3-column table (Private / Private / Public), 16px column headers, metric cells
  with a 1.5px `border-sage` stroke, and the row label placed **under** each cell row
  (`text-muted`, 12/700). Highlighted cells use `bg-alt`.
- **Tablet (768–1023px):** the same card shows the first private column vs the public
  column plus the tuition row (the row with `highlightIndex === 1`). `FullTable` is
  `hidden lg:flex`, `CompactTable` is `lg:hidden`.
- **Accessibility:** the visual card has no visible heading in the design, so an `sr-only` `<h2>`
  ("A comparison, at a glance") gives the section a name without adding visuals.
- The spec noted the Penpot frame uses `column-reverse`; the DOM is rendered in visual order
  instead, so screen readers and keyboard users get the correct sequence.

### 4.4 Popular programs — `src/components/home/PopularPrograms.tsx`

- Heading row: `SectionHeading` (28px mobile → 32px desktop) + a "View all programs" link with
  an 18px arrow (`IconArrowRight`), underlined, desktop-only (mobile has the "All programs" tile
  instead).
- Grid: **2 columns on mobile, 5 on desktop** (`grid-cols-2 lg:grid-cols-5`, 12px gap).
- Data: `getPopularSection(locale)` in `src/data/popularPrograms.ts` returns the title, the
  see-all link, the "All programs" label and the five programs with their descriptions. All
  strings come from `home.popular.*` in the JSON files.

**Card restyle (Q18)** — `src/components/programs/ProgramCard.tsx`:
- mirrored corners via the `variant` prop: `'a'` = top-left + bottom-right rounded (8px) with the
  other two at 24px; `'b'` is the mirror image;
- 1px `border-text`, `bg-surface`, **no shadow**;
- a 40×40 `bg-sage` icon tile with 12px radius and a 14/700 title;
- a 12px `text-muted` description pinned to the bottom (`mt-auto`).
The cards alternate `a`/`b` by index so the mirrored pattern reads as intended.

`SeeAllProgramsCard` is the mobile-only fifth tile (`lg:hidden`): sage surface, grid icon,
underlined label.

### 4.5 How it works — `src/components/home/HowItWorks.tsx`

- Section background `bg-sage`, 72px block padding on desktop.
- `<ol>` with the three steps **in numeric order** (Q11) — the design frame stacks them 3→2→1
  only because of its `column-reverse`; the DOM follows reading order.
- Each step: 40×40 `bg-accent` badge with a 20/700 number in `text-bg`, then a 17/700 title and
  15/400 body. Cards are informational (no links, no chevrons).
- Using `<ol>`/`<li>` means assistive tech announces "1 of 3", "2 of 3", …

### 4.6 Beta banner — `src/components/home/BetaFeedback.tsx`

- Card `bg-alt`, alternating 8px and 24px corner radii, 1px `border-text`, 20px padding on mobile / 32px on desktop.
- Mobile: stacked (title → body → link). Desktop: title+body on the left, the survey link
  right-aligned (`lg:flex-row lg:justify-between`).
- The link points to `home.beta.href` = `/survey` (Q12).

### 4.7 Footer — `src/components/footer/Footer.tsx`

- `bg-footer-bg` (dark brown in light mode, lighter brown in dark mode), 32px vertical padding.
- Left: `Logo tone="inverted"` + the tagline.
- Two `<nav>` columns ("Explore", "Community") built with `FooterColumn`, each
  `aria-labelledby` its own `h2`.
- Legal row: desktop shows "© 2026 KudaDalje.info" at 13/400; mobile shows the long copyright and
  10px legal links (Privacy Policy, Cookie Settings, Terms).
- **Link style split (Q13):** 15/700 `text-on-inverse` on mobile, 15/400 `text-footer-text` on desktop.

---

## 5. Shared layout and routes

TanStack Router’s root route renders the header, a main landmark with the route outlet, and the footer. Its top padding matches the fixed header (64px below 1024px and 72px from 1024px). The homepage renders Hero, ComparisonPreview, PopularPrograms, HowItWorks and BetaFeedback. About lets its content determine the footer position.

### Mobile navigation and footer

Below 1024px the hamburger opens a native modal dialog and moves focus to Close. Tab navigates within the modal, the background page is scroll-locked, and the menu scrolls on short screens. Close, Escape or a tap below the panel dismisses it and returns focus to the trigger. Selecting a destination closes the menu and focuses its heading. Resizing to desktop also closes it. The 390px reference panel is 566px tall, with 50px link rows and two 200 × 52px account actions. The tinted, blurred backdrop covers the full viewport. [Penpot menu board](https://design.penpot.app/?screen=workspace&file-id=7d5e2cb5-c062-80eb-8009-091900919112&page-id=913b07b5-58b7-80a6-8009-0918b6c91086&board-id=0878914f-7b18-5202-8b03-5f5b5031267d)

| Menu item (EN / BS) | URL | Current page |
|---|---|---|
| About / O nama | `/about` | About text and illustration |
| Universities / Univerziteti | `/universities` | Coming soon |
| Programs / Programi | `/programs` | Coming soon |
| Contact Us / Kontakt | `/contact` | Coming soon |
| Quiz / Kviz | `/quiz` | Coming soon |
| Login / Prijava | `/login` | Coming soon |
| Register / Registracija | `/signup` | Coming soon |

On desktop and mobile, Explore lists Universities, Programs, Compare, Match quiz, About and Contact Us. The dictionaries define the footer labels and URLs under `home.footer.explore`. Footer links have a minimum 44 × 44px target in both layouts. Each placeholder uses the shared DestinationPage component with a localized title, message and Home link. Menu and placeholder strings live under `mobileNavigation`.

### About page

The approved heading and paragraph live under `about.title` and `about.body` in both dictionaries. The page sets a localized browser title and reuses the site's header and footer. The two decorative open-book SVGs in `src/assets/about/` are local Penpot exports. The active theme selects the matching asset.

At 390px the page has 20px gutters, a 38px Fraunces heading, a 350 × 219px illustration and a 17px Roboto paragraph in that order. From 1024px the heading and paragraph share the left column and the book occupies the right. At 1440px the heading is 64px, the paragraph is 20px and the illustration is 480 × 300px. Copy can wrap in either language. [Mobile light](https://design.penpot.app/?screen=workspace&file-id=7d5e2cb5-c062-80eb-8009-091900919112&page-id=913b07b5-58b7-80a6-8009-0918b6c91086&board-id=60fc1a4b-3ea6-80e9-8009-091d030f8fb0) · [Mobile dark](https://design.penpot.app/?screen=workspace&file-id=7d5e2cb5-c062-80eb-8009-091900919112&page-id=913b07b5-58b7-80a6-8009-0918b6c91086&board-id=60fc1a4b-3ea6-80e9-8009-091d032a6ec2) · [Desktop light](https://design.penpot.app/?screen=workspace&file-id=7d5e2cb5-c062-80eb-8009-091900919112&page-id=913b07b5-58b7-80a6-8009-0918b6c91086&board-id=60fc1a4b-3ea6-80e9-8009-091d02e3617c)

## 6. Internationalisation

### Structure
```
content/i18n/en.json  →  src/lib/locale.ts (getTranslations)  →  components (props)
content/i18n/bs.json  ↗
```

- **Only `src/lib/i18n.ts` imports the JSON files.** Components never do — this was the main
  architectural fix versus the old `MobileHomepageLightHero`, which imported `en.json` directly.
- The app sets the HTML language from `defaultLocale` at startup so screen readers use the selected build language.
- `Translations = typeof en`, so `bs.json` is type-checked against the English key shape. A
  missing or misspelled Bosnian key is a compile error.
- Data helpers (`getPopularSection`, `getComparisonPreview`, `getPrimaryNav`, …) take a
  `locale` and return ready-to-render objects, keeping components free of lookup logic.

### New keys
`home.header.*`, `home.hero.*` (incl. `eyebrow`), `home.comparison.*` (heading, chip, title,
subtitle, footnote, columns, rows, values), `home.popular.*` (title, seeAll, seeAllHref,
allPrograms, per-program name/description), `home.howItWorks.*` (title + steps array),
`home.beta.*`, `home.footer.*` (tagline, column titles, link arrays, copyrights, legal links).

### Bosnian
`bs.json` is fully translated (Q1 approved): e.g. "Gdje studirati u Sarajevu, jasno upoređeno.",
"Školarina godišnje", "5.200 KM", "Budžet ili 2.200 KM". Note the locale-appropriate decimal
separator (`.` instead of `,`) and `KM` instead of `BAM`.

---

## 7. Accessibility

- Exactly **one `<h1>`** (hero). Every other section has an `<h2>` (`sr-only` for the comparison
  card, which has no visible heading in the design).
- Sections are linked to their headings with `aria-labelledby` (`hero-heading`,
  `popular-heading`, `how-it-works-heading`, `beta-heading`); the comparison and footer navs use
  the same technique.
- Icon-only controls (`search`, `account`, `menu`, `theme`) are real `<button>`s with
  `aria-label`s, all translated.
- Decorative SVG icons are `aria-hidden="true"`.
- Every interactive element has a visible focus ring: `focus-visible:outline-2
  focus-visible:outline-offset-2 focus-visible:outline-text`.
- Steps use an ordered list, so step numbers are conveyed structurally, not only visually.
- Contrast: `text-muted` on `bg-bg` and `text-text` on `bg-alt` / `bg-sage` all pass 4.5:1 for
  body text in both themes; the dark palette swaps to cream-on-brown pairs.

---

## 8. Responsive strategy

| Range | Layout |
|---|---|
| ≤ 767px (mobile) | Single column, 20px gutter, centred hero, 2-column card grid, comparison hidden |
| 768–1023px (tablet) | Mobile header and compact comparison |
| ≥ 1024px (`lg`) | Two-column hero, inline header nav, 5-column card grid, full comparison table, 1200px container |
| Design reference width | 1440px desktop / 390px mobile |

The comparison section appears at `md`. The header and About layout switch at `lg`.

---

## 9. Files added / changed

### Added
| File | Purpose |
|---|---|
| `src/components/ui/Container.tsx` | 1200px / 20px-gutter content column |
| `src/components/ui/Section.tsx` | Section wrapper with padding + bg tokens |
| `src/components/home/Hero.tsx` | Responsive hero (replaces the mobile-only one) |
| `src/components/home/ComparisonPreview.tsx` | Full + compact comparison card |
| `src/components/home/HowItWorks.tsx` | Three numbered steps on sage |
| `src/components/home/BetaFeedback.tsx` | Beta banner with survey link |
| `src/components/footer/Footer.tsx` | Site footer with two nav columns |
| `src/data/navigation.ts` | Header nav links + auth hrefs |
| `src/data/comparisonPreview.ts` | Typed comparison model + sample data |
| `src/components/icons/IconArrowRight.tsx` | Link arrow |
| `src/components/icons/IconAccount.tsx` | Mobile account icon |

### Changed
| File | Change |
|---|---|
| `src/styles/global.css` | `--color-accent`, three pair tokens, full `:root.dark` palette, base body styles |
| `index.html` | Pre-paint theme script (no dark-mode flash) |
| `src/components/header/Header.tsx` | 64/72px flat header, inline nav, action group, i18n labels |
| `src/components/header/Logo.tsx` | `tone` prop for the footer |
| `src/lib/theme.ts` | Reads and updates the theme used by the header |
| `src/components/home/PopularPrograms.tsx` | New heading row + responsive grid + All-programs tile |
| `src/components/programs/ProgramCard.tsx` | Mirrored corners, sage icon tile, no shadow |
| `src/components/programs/SeeAllProgramsCard.tsx` | Mobile-only sage tile |
| `src/components/ui/SectionHeading.tsx` | Optional `id`, `ReactNode` children |
| `src/components/ui/Button.tsx` | 700-weight labels |
| `src/data/popularPrograms.ts` | Exposes `allPrograms` label |
| `src/data/hero.ts` | `eyebrow` key added |
| `content/i18n/en.json` / `bs.json` | Full homepage copy, EN + BS |
| `src/routes/index.tsx` | Composes the whole page |

### Removed
- `src/components/home/MobileHomepageLightHero.tsx` — superseded by `Hero.tsx` (Q16); it was the
  only component importing `en.json` directly.

---

## 10. Verification

Run `npm run lint`, `npm run check` and `npm run build` in `frontend/`. Check the homepage menu at 390px, the 1023/1024px transition, short landscape scrolling and footer keyboard navigation at 360px and 1440px. Check About in EN and BS in both themes, including direct refresh and Back. The branch tracker records the results and browser test conditions. [Verification history](kudadalje-agent-docs/progress/feat/mobile-navigation.md)

## 11. Known deviations and follow-ups

- **D1 — Font family.** The design uses DM Sans; the team chose to keep **Roboto** (Q2). Sizes,
  weights and line-heights follow the design, so switching later only requires changing
  `--font-sans` in `global.css`.
- **Comparison preview.** Phones omit the section. Tablets show two columns and desktops show the full table.
- **Sample data.** The comparison card renders static illustrative values. Replace
  `getComparisonPreview` with a real fetch when the catalog API exists (the component needs no
  changes — only the data shape must stay the same).
- **Future routes.** Compare, survey, program details and the Community and legal destinations still need pages.
- **Mobile account button.** The account shortcut still needs an auth action (Q5).
- **Icons.** All five program cards use `IconCode`; the design implies per-field icons. Add
  icon ids to `ProgramIconId` in `src/data/popularPrograms.ts` and map them in `ProgramCard`
  when the icon set is finalised.
- **Bosnian review.** Translations were written by the AI and approved by the user; a native
  speaker review of terminology (e.g. "smjer", "školarina") is still worthwhile.
