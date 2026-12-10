# Mobile Homepage Light Header — Build Instructions for Fable

> Historical homepage reference. These notes describe an earlier design or implementation. For current routes, stack, typography and checks, use the [frontend blueprint](blueprint.md) and [frontend agent guide](../AGENTS.md).

This is the original light-header brief. The current React header, mobile dialog and route behavior are documented in the [frontend implementation notes](Homepage_FAQ_Explained.md#5-shared-layout-and-routes).

Source Figma: https://www.figma.com/design/Of2Tut8uymeB2XtqolU6hH/Homepage?node-id=90-1056&t=yd61QxOalSS4zT3a-4
Node: Header 90:1056, 390 x 64 px, mobile light
Screenshot reference: image 1 in the conversation — cream header, dark brown wordmark, moon button, amber menu button
Scope: ONLY this header. Do not build the rest of the homepage, hero, footer, menu drawer, or a dark-mode page in this task.

## 1. Design truth — do not invent values

Use only the values below. If a value is missing from Figma, ask in section 9 instead of guessing.

### 1.1 Frame
- Header frame: 390 px wide, 64 px high
- Layout: flex row, space-between, vertically centred
- Horizontal padding: 20 px left and right
- Background: #FFFAF0, token --color-bg
- Bottom border: 2 px solid #472D30
- Shadow: 0 2 px 15 px rgba(0,0,0,0.20)
- No top, left or right border. No border radius on the header itself.

### 1.2 Colours — Tailwind v4 tokens
- --color-bg: #FFFAF0 — header background
- --color-text: #472D30 — logo wordmark, header border
- --color-muted: #723D46 — .info suffix
- --color-alt: #FFE1A8 — menu button background
- --color-icon: #1D1B20 — icon colour, M3 sys light on-surface from Figma
- --color-shadow: rgba(0,0,0,0.20) — header shadow only

### 1.3 Typography
- Logo wordmark KudaDalje: Fraunces SemiBold, 22 px, line-height normal, colour --color-text, font-variation SOFT 0, WONK 1
- Logo suffix .info: DM Sans Regular, 14 px, line-height normal, colour --color-muted, font-variation opsz 14
- Logo layout: flex row, baseline aligned, gap 2 px, no wrap. Logo frame in Figma is 141 x 27 px at x 20, y 18.5.
- No other text in the header.

### 1.4 Actions — right side
- Actions frame: 96 x 44 px, flex row, gap 8 px, at x 274, y 10 in Figma
- Every action button: 44 x 44 px, border-radius 12 px, icon 24 x 24 px centred
- Theme switcher 90:1061: 44 x 44 px, transparent background, moon icon 24 x 24 px, border-radius 12 px
- Menu 90:1065: 44 x 44 px, background --color-alt #FFE1A8, hamburger menu icon 24 x 24 px, border-radius 12 px
- Account 90:1063: HIDDEN in Figma, 44 x 44 px, user icon 22 x 22 px. Do NOT render it by default. Build the component ready, but do not show it until Q5 is answered.

### 1.5 Structure from Figma metadata
- Header 90:1056
  - Logo 90:1057
    - KudaDalje 90:1058, text
    - .info 90:1059, text
  - Actions 90:1060
    - Theme switcher 90:1061, Icon/moon 90:1062
    - Account 90:1063, hidden, Icon/user 90:1064
    - Menu 90:1065, menu instance 90:1066

## 2. Tech stack

- Astro, latest stable, with TypeScript strict
- React for interactive header parts, via @astrojs/react, as Astro islands
- Tailwind CSS v4, via @tailwindcss/vite. Do NOT install Tailwind v3, PostCSS config, or tailwind.config.js. Tailwind v4 uses CSS-first config with @theme.
- Fonts: Fraunces and DM Sans. Load them as in Q7 — do not assume Google Fonts CDN until the user confirms.
- Fastify: install it as in Install.md, but it is NOT used by this header. The header is static plus client-side theme state. Do not add an API call for the header.
- Follow Install.md in the project root for every npm command. The user runs those manually on Ubuntu.

## 3. Directory tree — create exactly this

Fable must create the tree below before writing component code. Create missing parent folders first. Do not put header code in src/pages/index.astro directly, and do not put icons in src/pages.

```
kudadalje/
  .ai/
    MobileHomepageLight_Header.md
  Install.md
  package.json
  astro.config.mjs
  tsconfig.json
  public/
    icons/
      moon.svg
      menu.svg
      user.svg
  src/
    styles/
      global.css
    layouts/
      BaseLayout.astro
    components/
      header/
        Header.tsx
        Logo.tsx
        ThemeSwitcher.tsx
        MenuButton.tsx
        AccountButton.tsx
      ui/
        IconButton.tsx
      icons/
        IconMoon.tsx
        IconMenu.tsx
        IconUser.tsx
    pages/
      index.astro
  server/
    index.mjs
```

Notes on the tree:
- src/components/header/Header.tsx is the composition root for the header.
- src/components/ui/IconButton.tsx is the reusable 44 x 44 px, radius 12 px button. ThemeSwitcher, MenuButton and AccountButton must all use it, with a variant prop, not duplicate button styles.
- src/components/icons/ holds one React component per SVG. Each takes className only, no hardcoded size or colour, so IconButton controls size and colour.
- public/icons/ holds the downloaded SVG files from section 6. src/components/icons/ must import or inline those SVGs, never a Figma URL.
- server/index.mjs is the Fastify entry point. Create an empty placeholder with a health route only. Do not wire the header to it.

## 4. Reusable components and props

### 4.1 IconButton — src/components/ui/IconButton.tsx
- Props: aria-label string required, onClick optional, variant plain or alt, type button, children ReactNode, className optional for layout only
- plain: transparent background, icon colour --color-icon
- alt: background --color-alt, icon colour --color-icon
- Base: flex, items-centre, justify-centre, size 44 px, rounded 12 px, shrink-0, overflow hidden, cursor pointer
- States: hover — slight darken via Tailwind opacity or brightness, focus-visible — 2 px outline in --color-text with 2 px offset, active — scale 0.97, disabled — opacity 50 percent
- Accessibility: real button element, aria-label on every instance, no div with onClick

### 4.2 Icons — src/components/icons/IconMoon.tsx, IconMenu.tsx, IconUser.tsx
- One component per icon, 24 x 24 px by default via className from IconButton, 22 x 22 px for user only if Figma size is kept — ask in Q5 if unsure
- Use the downloaded SVG paths from section 6, as inline SVG with currentColor, viewBox preserved, aria-hidden true, no title inside the icon
- Do not use emoji, do not use a font icon, do not use the Material 3 Figma component name as an import

### 4.3 Logo — src/components/header/Logo.tsx
- Props: href string, default slash, className optional
- Renders an anchor, flex row, items-baseline, gap 2 px, whitespace-nowrap
- First span: KudaDalje, font-display, font-semibold, text 22 px, colour --color-text
- Second span: .info, font-sans, font-normal, text 14 px, colour --color-muted
- Hover: underline none, opacity 90 percent. Focus-visible outline as in IconButton.
- Do not split the logo into two separate links.

### 4.4 ThemeSwitcher — src/components/header/ThemeSwitcher.tsx
- Uses IconButton variant plain, aria-label Toggle theme, IconMoon inside
- Behaviour in this task: toggle a dark class on document.documentElement and persist the choice in localStorage under key kudadalje-theme, values light or dark. Default light.
- Figma shows only the moon icon in light mode. There is no sun icon in this node. Do not invent a sun SVG. Use the answer to Q2 for the dark-mode icon, or reuse the moon icon rotated only if the user approves it.
- Must be a React island, client load, because it needs browser state. Do not make the whole page a React island.

### 4.5 MenuButton — src/components/header/MenuButton.tsx
- Uses IconButton variant alt, aria-label Open menu, IconMenu inside
- onClick behaviour is undefined in Figma. Do not build a drawer, dropdown, or navigation page until Q1 is answered. In this task, accept an onMenuClick prop and call it. The parent passes a placeholder that does nothing yet, or the behaviour from Q1.
- aria-expanded and aria-controls only if Q1 confirms a menu panel exists.

### 4.6 AccountButton — src/components/header/AccountButton.tsx
- Uses IconButton variant plain, aria-label Account, IconUser inside
- Build it, export it, do NOT render it in Header.tsx until Q5 is answered. Add a code comment: hidden in Figma node 90:1063.

### 4.7 Header — src/components/header/Header.tsx
- Props: onMenuClick optional, className optional
- Root: header element, sticky only if Q4 says sticky, otherwise static. Background --color-bg, border-b 2 px solid --color-text, shadow as in 1.1, px 20 px, height 64 px, flex, items-centre, justify-between, width 100 percent
- Left: Logo. Right: div flex row gap 8 px with ThemeSwitcher then MenuButton. Order matters: theme first, menu second, as in Figma.
- No search box, no nav links, no CTA in this header. Do not add them.

### 4.8 Layout and page wiring
- src/styles/global.css: import tailwindcss first, then @theme tokens for colours and fonts, then base body styles: background --color-bg, colour --color-text, font-sans DM Sans, antialiased. Define --font-display Fraunces, serif and --font-sans DM Sans, sans-serif.
- astro.config.mjs: Astro with react integration and tailwindcss via Vite plugin. No other integrations in this task.
- src/layouts/BaseLayout.astro: html head with title KudaDalje.info, meta viewport, font links from Q7, link to global.css, body with slot. Import Header from src/components/header/Header.tsx with client load directive.
- src/pages/index.astro: use BaseLayout, render Header once at the top, then a clearly marked placeholder main section for the rest of the homepage. Do not build that main section here.

## 5. Tasks and subtasks

### Task 0 — Setup and verification
- 0.1 Confirm Install.md steps were run by the user and package.json contains astro, @astrojs/react, react, react-dom, tailwindcss, @tailwindcss/vite, fastify. If a package is missing, stop and tell the user which command from Install.md to run. Do not run npm install yourself.
- 0.2 Create the directory tree in section 3.
- 0.3 Create astro.config.mjs with react and tailwindcss Vite plugin. Create src/styles/global.css with the Tailwind v4 import and @theme tokens.
- Acceptance: npm run dev starts, no config error.

### Task 1 — Design tokens and fonts
- 1.1 Add all colours from 1.2 to @theme in global.css. Use the exact hex values.
- 1.2 Add font-display and font-sans tokens. Add font-variation settings for the logo in Logo.tsx, not in global CSS.
- 1.3 Load Fraunces SemiBold and DM Sans Regular only as decided in Q7. Verify both render, with serif and sans-serif fallbacks.
- Acceptance: logo text matches Figma weight, size and colour at 390 px width.

### Task 2 — Icons and assets
- 2.1 Download every SVG in section 6 with curl -L to public/icons/. Do not keep Figma URLs in code.
- 2.2 Open each SVG, identify moon, menu and user, rename files to moon.svg, menu.svg, user.svg. If an SVG does not match, stop and list it in the questions file.
- 2.3 Create IconMoon, IconMenu, IconUser as in 4.2, using currentColor.
- Acceptance: icons render at 24 px, colour #1D1B20, no broken image, no external URL in the built page.

### Task 3 — Reusable IconButton
- 3.1 Create src/components/ui/IconButton.tsx with plain and alt variants, focus and hover states from 4.1.
- 3.2 Test it with a plain and an alt instance side by side before using it in the header.
- Acceptance: both variants are 44 x 44 px, radius 12 px, keyboard focus visible.

### Task 4 — Logo
- 4.1 Create Logo.tsx as in 4.3.
- 4.2 Check baseline alignment: .info sits on the same baseline as KudaDalje, gap 2 px, no wrap at 390 px.
- Acceptance: logo measures about 141 x 27 px in the browser at 390 px viewport.

### Task 5 — ThemeSwitcher and MenuButton
- 5.1 Create ThemeSwitcher.tsx as in 4.4, client-side only.
- 5.2 Create MenuButton.tsx as in 4.5, with onMenuClick prop only.
- 5.3 Create AccountButton.tsx as in 4.6, but do not render it.
- Acceptance: theme button toggles the html class and localStorage, menu button calls its prop, account button is not visible.

### Task 6 — Header assembly and page integration
- 6.1 Create Header.tsx as in 4.7, using Logo, ThemeSwitcher, MenuButton and IconButton only.
- 6.2 Wire Header into BaseLayout.astro with client load, and render it in src/pages/index.astro.
- 6.3 Set header height 64 px, padding 20 px, border and shadow exactly as in 1.1.
- Acceptance: header is 64 px high, full width, logo left, two buttons right, gap 8 px between buttons.

### Task 7 — Responsive and visual QA
- 7.1 Test at 390 px width first, then 360 px and 768 px. Header must not overflow, logo must not wrap, buttons must stay 44 px.
- 7.2 Compare a screenshot of localhost:4321 at 390 px with image 1 and the Figma export in section 6. List every pixel difference over 2 px and fix it.
- 7.3 Keyboard test: Tab reaches logo, theme button, menu button in that order. Enter and Space activate buttons. Screen reader announces the aria-labels.
- 7.4 Run the Astro build. Fix TypeScript and Tailwind errors. Do not ship with build warnings about the header.
- Acceptance: build passes, 390 px screenshot matches Figma, no console errors on load or on theme toggle.

## 6. Assets — download first, never hotlink

Figma asset URLs expire after 7 days. Download them now, save to public/icons/, then delete the URLs from code.

- Moon icon from design context: https://www.figma.com/api/mcp/asset/6dab2d41-b558-4968-bc33-5ceb565a1b58.svg
- Header export PNG, reference only: https://www.figma.com/api/mcp/asset/21849689-a187-4351-acab-be74e5e12c44.png
- Unlabelled SVGs from Figma download_assets for node 90:1056 — inspect each file to identify it, do not guess by order:
  - https://www.figma.com/api/mcp/asset/dcd4bba0-cb66-4387-a10f-8d83fdc13589.svg
  - https://www.figma.com/api/mcp/asset/32d6b94d-6843-4f1f-af45-608641a79353.svg
  - https://www.figma.com/api/mcp/asset/58f11669-b482-4f2a-87a0-fac98ec20dc6.svg
  - https://www.figma.com/api/mcp/asset/da1df21a-e2d3-4645-a750-e0236a74661b.svg
  - https://www.figma.com/api/mcp/asset/5a6d5482-bf29-43a9-b6b6-4e504981911b.svg
  - https://www.figma.com/api/mcp/asset/74e64a8b-ac58-471a-a100-3c295857a38f.svg

Download example, run from the project root:

```
mkdir -p public/icons
curl -f -L -o public/icons/moon.svg https://www.figma.com/api/mcp/asset/6dab2d41-b558-4968-bc33-5ceb565a1b58.svg
```

## 7. Do NOT do

- Do not build the homepage body, hero, cards, footer, or any other section.
- Do not build a menu drawer, mobile nav, search, login page, or dark-mode design.
- Do not render the hidden Account button.
- Do not use Tailwind v3, tailwind.config.js, inline styles for colours, or hardcoded hex values in components. Use the @theme tokens.
- Do not use Figma asset URLs at runtime.
- Do not add lucide-react, shadcn, or another UI library unless the user approves it in Q2 or Q7.
- Do not change the Figma file, and do not change the logo text, spelling, or .info suffix.

## 8. Definition of done

- Header matches Figma node 90:1056 at 390 px: 64 px high, 20 px side padding, colours, fonts, 44 px buttons, 8 px gap, 2 px bottom border, shadow.
- All components in section 4 exist, are reusable, and Header uses them.
- npm run build passes. npm run dev shows the header on the homepage with no console errors.
- No Figma URL remains in src or public. No hidden Account button is visible.
- Fable lists any open question it could not resolve, instead of silently guessing.

## 9. STOP — Questions Fable must ask the user before writing code

Fable: ask all of these in one message and wait for answers. Do not start Task 1 to Task 7 until the user answers, or says use the defaults in brackets. Copy this list when asking.

- Q1 Menu: what happens when the menu button is clicked? Options: open a slide-in drawer, open a dropdown, go to a navigation page, do nothing yet. Default: do nothing yet, onMenuClick placeholder only.
- Q2 Theme: should the moon button switch the whole site to dark mode, or only this header? What icon shows in dark mode — sun, and from where? Is there a dark palette, or only this light header? Default: toggle html dark class and localStorage, keep moon icon, no dark palette yet.
- Q3 Logo: where does the logo link go? Options: slash home, no link, another URL. Default: slash.
- Q4 Header position: static, sticky top, or fixed top? If sticky or fixed, what is the z-index and does the page content need top padding? Default: static, as in Figma.
- Q5 Account: the Account button is hidden in Figma node 90:1063. Should it appear when a user is logged in, always, or never in this task? If it appears, where does it link? Default: never in this task, component built but not rendered.
- Q6 Breakpoints: Figma is 390 px mobile only. What should the header do above 390 px — same layout stretched, max-width container, different desktop header? What max width? Default: same layout, full width, no max-width.
- Q7 Fonts: how should Fraunces and DM Sans load? Options: Google Fonts link in BaseLayout, npm fontsource packages, local files in public/fonts. Default: Google Fonts link, with system fallbacks.
- Q8 Fastify: is Fastify needed for this header at all? If yes, which endpoint does the header call, and what data does it return? Default: no endpoint, header is static.
- Q9 Project start: the folder currently has no package.json. Should Fable scaffold a new Astro project in place, or should the user run the Install.md commands first and Fable only adds files after that? Default: user runs Install.md first.
- Q10 Language and title: page title and html lang — KudaDalje.info, lang bs, hr, sr, or en? Default: title KudaDalje.info, lang en, unless the user says otherwise.

How the user should answer: copy Q1 to Q10, write one short answer per line, for example Q1 drawer, Q2 whole site, Q3 slash. If anything above is wrong — colour, size, font, button order — say so in the same reply and Fable must fix section 1 before coding.
