# fix/P1-tasks

2026-12-19 22:27 CET | Codex | Checked branch, frontend guidance and task scope and initialized the branch tracker | Implement the two approved Task 5 changes only.
2026-12-19 22:27 CET | Codex | Inspected the current program header, catalog, locale files and frontend verification tools | Confirmed four existing facts, optional program details and no credit totals in the catalog.
2026-12-19 22:27 CET | Codex | Checked resolver consumers, program tests and browser test setup | Confirmed how to expose one numeric ECTS total per offering to both languages and reuse browser checks.
2026-12-19 22:28 CET | Codex | Removed the category label and its spacing and added ECTS to program facts | Shared one optional number across locales, added BS and EN labels, and placed ECTS first in the desktop grid and mobile list. Left catalog values unset.
2026-12-19 22:28 CET | Codex | Reviewed updated program rendering and formatting for both sample Economics pages | Exited with code 1. Reviewing output.
2026-12-19 22:28 CET | Codex | Added program detail regression checks and updated the university handoff | Tests cover localized SSR without category text, five facts starting with ECTS, missing credits and catalog resolution. Task 5 remains open.
2026-12-19 22:28 CET | Codex | Applied Biome's suggested wrapping and ran frontend Biome CI, typecheck and unit tests | Formatting fixed, Biome CI, npm run check and all unit tests passed.
2026-12-19 22:28 CET | Codex | Built the production frontend and ran the program SSR suite and whitespace check | npm run build, all program SSR checks and git diff --check passed.
2026-12-19 22:28 CET | Codex | Tested an in-memory offering with 180 ECTS, different duration text per locale and verified dictionary parity | Both locales resolved the same credits and their respective text. BS and EN keys and placeholders match. No sample credits written to the catalog.
2026-12-19 22:29 CET | Codex | Checked the production program page in Chrome with a long title in both themes and languages | Exited with code 13. Reviewing output.
2026-12-19 22:29 CET | Codex | Retried local Chrome after sandbox loopback denial and checked layout, return links and bookmarks | Passed all 20 language, theme and viewport combinations, keyboard navigation, scroll and focus restoration, bookmark sign-in and toggles.
2026-12-19 22:29 CET | Codex | Reviewed 360, 1024 and 1440px screenshots and final diff | ECTS and header spacing verified. Existing mobile title wrapping can split long words at 360px. No changes outside the approved frontend scope.
2026-12-20 14:20 CET | Codex | Saved agreed Task 6 plan in frontend/ai/Compare.md and linked it from the priority queue | Documentation only. Task 6 remains queued for implementation.
