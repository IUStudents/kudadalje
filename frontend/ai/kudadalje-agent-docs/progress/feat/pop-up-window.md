2026-12-09 18:00 CET | Codex | Inspected the branch, frontend guidance and Penpot handoff | Confirmed the shared root, footer entry and responsive theme tokens.
2026-12-09 18:01 CET | Codex | Implemented bilingual cookie notice, desktop launcher, responsive preferences and footer entry | Choices persist locally and future categories are marked unavailable.
2026-12-09 18:01 CET | Codex | Ran frontend Biome CI, typecheck and production build | All passed.
2026-12-09 18:03 CET | Codex | Tested the production UI in Chrome and stopped the preview | Passed at widths from 360 to 1440px, including dark mode, short viewport, footer and desktop opening, Escape, saved choices after navigation, mobile menu and blocked storage.
2026-12-09 18:09 CET | Codex | Adjusted cookie panels and backdrop | Added inset positioning, shadow, subtle blur and reduced-motion-aware entrance.
2026-12-09 18:10 CET | Codex | Verified floating cookie panels | Biome CI, typecheck, production build and Chrome responsive behavior passed, including dark mode, short viewport and blocked storage.
2026-12-09 18:16 CET | Codex | Updated the Essential cookie option | Its localized label now wraps a permanently checked, disabled checkbox with gray theme-aware styling.
2026-12-09 18:16 CET | Codex | Ran Biome CI, typecheck and the frontend production build | All checks passed.
2026-12-09 18:18 CET | Codex | Exercised preferences in headless Chrome | Essential stayed checked and disabled with grayscale styling at 360 and 1440px in both themes. Optional choices saved and reopened correctly.
2026-12-09 18:20 CET | Codex | Removed the cookie preferences close button and its localized labels | The dialog keeps its accessible title and preference actions.
2026-12-09 18:20 CET | Codex | Checked modal dismissal handlers and ran frontend validation | Native Escape handling and both save actions are intact. Biome CI, typecheck and production build passed.
2026-12-09 18:26 CET | Codex | Unified the first-visit cookie notice across breakpoints | One modal opens on load, expands into settings and prevents Escape dismissal. Accept all saves both optional categories.
2026-12-09 18:26 CET | Codex | Ran Biome CI, typecheck and production build | All passed.
2026-12-09 18:27 CET | Codex | Fixed native Escape dismissal found in Chrome and reran verification | Both modal views resisted Escape and outside clicks at 360, 768 and 1440px. Saved choices, Accept all, reload, Biome CI, typecheck and build passed.
2026-12-09 18:30 CET | Codex | Positioned the compact notice on desktop | The notice uses a 24px right margin and automatic left margin at the desktop breakpoint.
2026-12-09 18:30 CET | Codex | Verified the desktop notice positioning change | Frontend Biome CI, typecheck and production build passed.
