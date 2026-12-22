# Universities frontend handoff

**Branch `feat/universities`.** Read the [frontend instructions](../AGENTS.md), [branch tracker](kudadalje-agent-docs/progress/feat/universities.md) and [MVP blueprint](blueprint.md).

| Public route | Existing route file | Current behavior |
| --- | --- | --- |
| `/universities` | [University index](../src/routes/%7B-$locale%7D/universities/index.tsx) | Lists the four Penpot universities with type filters and mobile card expansion. |
| `/universities/$uni` | [University detail](../src/routes/%7B-$locale%7D/universities/$uni.tsx) | Resolves the university, selected faculty, program cards and forum. |

The directory and university detail use separate routes. Follow the [homepage](../src/routes/%7B-$locale%7D/index.tsx) for composing the shared header, main content and footer. [BaseLayout](../src/layouts/BaseLayout.tsx) renders its children. The Fastify catalog API, PostgreSQL university records and university forums are planned dependencies.

## Penpot references

| View | Desktop 1440 · Light | Mobile 390 · Light | Mobile 390 · Dark |
| --- | --- | --- | --- |
| University directory | [Overview](https://design.penpot.app/?screen=workspace&team-id=eefcddd4-c46e-813b-8009-0a3277f5f3d8&file-id=7d5e2cb5-c062-80eb-8009-091900919112&page-id=913b07b5-58b7-80a6-8009-0918b6c91086&layout=layers&board-id=60fc1a4b-3ea6-80e9-8009-0924d9ab4462) | [Overview](https://design.penpot.app/?screen=workspace&team-id=eefcddd4-c46e-813b-8009-0a3277f5f3d8&file-id=7d5e2cb5-c062-80eb-8009-091900919112&page-id=913b07b5-58b7-80a6-8009-0918b6c91086&layout=layers&board-id=60fc1a4b-3ea6-80e9-8009-092624a3bf79) | [Overview](https://design.penpot.app/?screen=workspace&team-id=eefcddd4-c46e-813b-8009-0a3277f5f3d8&file-id=7d5e2cb5-c062-80eb-8009-091900919112&page-id=913b07b5-58b7-80a6-8009-0918b6c91086&layout=layers&board-id=60fc1a4b-3ea6-80e9-8009-092634afa6f6) |
| Shared university detail component | [Master](https://design.penpot.app/?screen=workspace&team-id=eefcddd4-c46e-813b-8009-0a3277f5f3d8&file-id=7d5e2cb5-c062-80eb-8009-091900919112&page-id=913b07b5-58b7-80a6-8009-0918b6c91086&layout=layers&board-id=60fc1a4b-3ea6-80e9-8009-092a36513fab) | [Master](https://design.penpot.app/?screen=workspace&team-id=eefcddd4-c46e-813b-8009-0a3277f5f3d8&file-id=7d5e2cb5-c062-80eb-8009-091900919112&page-id=913b07b5-58b7-80a6-8009-0918b6c91086&layout=layers&board-id=60fc1a4b-3ea6-80e9-8009-092ac931da44) | [Master](https://design.penpot.app/?screen=workspace&team-id=eefcddd4-c46e-813b-8009-0a3277f5f3d8&file-id=7d5e2cb5-c062-80eb-8009-091900919112&page-id=913b07b5-58b7-80a6-8009-0918b6c91086&layout=layers&board-id=60fc1a4b-3ea6-80e9-8009-092b1a560d0c) |
| IUS detail with university-specific content | [Interactive example](https://design.penpot.app/?screen=workspace&team-id=eefcddd4-c46e-813b-8009-0a3277f5f3d8&file-id=7d5e2cb5-c062-80eb-8009-091900919112&page-id=913b07b5-58b7-80a6-8009-0918b6c91086&layout=layers&board-id=60fc1a4b-3ea6-80e9-8009-092aa09f7c9e) | [FENS selected](https://design.penpot.app/?screen=workspace&team-id=eefcddd4-c46e-813b-8009-0a3277f5f3d8&file-id=7d5e2cb5-c062-80eb-8009-091900919112&page-id=913b07b5-58b7-80a6-8009-0918b6c91086&layout=layers&board-id=60fc1a4b-3ea6-80e9-8009-092aca687565) | [FENS selected](https://design.penpot.app/?screen=workspace&team-id=eefcddd4-c46e-813b-8009-0a3277f5f3d8&file-id=7d5e2cb5-c062-80eb-8009-091900919112&page-id=913b07b5-58b7-80a6-8009-0918b6c91086&layout=layers&board-id=60fc1a4b-3ea6-80e9-8009-092b1b9edaa1) |

The detail masters are linked to UNSA, IUS, SSST and IBU instances. For future Penpot edits, change shared layout in the master and faculty content in the corresponding component under **Universities / Faculty programs**. Keep university-specific text overrides. The desktop prototype has separate boards for tab states. Each mobile theme shows one representative state per university, as requested.

## Overview and shared detail route

1. At `/universities`, render a card for each university with its campus image, institution type, location and accreditation. Keep the public/private filter and mobile card expansion from the [overview design](#penpot-references).
2. Link each card to `/universities/$uni` with `params={{ uni: university.slug }}`. Read `uni` from the URL so a click, direct visit and refresh resolve the same university. Use its record for the heading, campus facts, faculties, programs and forum context. Show the university-not-found state for an unknown slug. When the catalog API is available, load the directory from it and include `uni` in the detail query key.
3. On detail, start with the back link, university name and bookmark. Follow with the [campus overview](../src/components/universities/CampusOverview.tsx), faculty selector, programs and university forum. The guest forum action leads to sign-in.

The completed [Task 9 layout](UniversityDetailLayout.md) supersedes the two-panel Penpot overview. The photo placeholder is 4:3 below 640px and square above that breakpoint. The institution badge, location and accreditation use the localized university record and a single description list for both facts. The map panel follows the facts, spans both columns at 640–1023px and occupies the right column from 1024px.

[Task 10](GoogleMapsIntegration.md) adds a campus selector, independent directions and an explicitly activated map. All four universities retain the static fallback while entrance review is pending. The facts card keeps the university location. Campus selection is local to the university and independent of the faculty. See the [release record](GoogleMapsIntegration.md#release-record--2026-12-20) for data and deployment checks.

## Forum questions

[Task 12](ForumQuestions.md) adds an inline form above the threads for all four demo roles. A title is required and details are optional. The guest action returns to the originating forum with the title focused after demo login. A faculty change preserves the draft. The forum handles direct thread links after restoring tab data. Existing examples retain their localized titles and sample replies.

[Step 12.5](Step12.5.md) adds Edit and Delete after the reply count on the active author’s submitted questions. Switching forms prompts before discarding changes. Faculty navigation keeps the draft. Saving preserves the thread link. Confirming deletion of the linked thread replaces just the fragment with `#forum` and keeps the locale, university and faculty. Missing question links show a localized notice after session restoration.

## Program details

The [program route](../src/routes/%7B-$locale%7D/programs/$uni.$faculty.$program.tsx) uses the university slug, faculty ID and program slug together. The [resolver](../src/data/programs.ts) checks the hierarchy before returning the selected offering. The same slug may exist at several universities. A mismatched path returns 404.

- Open a program from a university card or saved bookmark. For example, `/en/programs/ius/fba/ekonomija` returns to `/en/universities/ius?faculty=fba#program-ekonomija`. The loader supplies translations before the router scrolls to the card. Keyboard focus resumes on its link.
- **Compare this program** opens [Compare](Compare.md) in the current language with Program 1 selected. Both selectors allow the same program name at different institutions. Each completed card opens the localized detail page in a new tab. Check IUS and UNSA Economics, mobile Change and Cancel, and clearing either card. Refreshing or returning after leaving starts empty.
- The academic field stays in the catalog and is hidden above the program name. Store verified total credits once in `FacultyProgram.ects` for both languages. ECTS appears first in the five study and admission facts.
- Add verified localized values under `FacultyProgram.details.bs` and `.en`. Missing facts and lists use the corresponding `programDetail.json` placeholders. Only populate `verifiedInsight` with a verified observation, source name and link.
- The [program view](../src/components/programs/ProgramDetail.tsx) stacks facts and cards below 1024px. Check light and dark themes at 360, 390, 768, 1024 and 1440px, including long names.
- From `frontend/`, run `node --test tests/*.test.mjs` for catalog, bookmark and comparison coverage. After `npm run build`, run `node --test tests/programs.ssr.mjs` for concurrent SSR, comparison entry points and legacy redirects.

## Faculty tabs and program grid

[FacultyPrograms](../src/components/universities/FacultyPrograms.tsx) reads `?faculty=` and falls back to the first faculty for missing or invalid IDs. Selection replaces the current history entry, clears the old program anchor and preserves scroll. Selecting the current faculty does nothing. The native dropdown below 1024px and keyboard tabs from 1024px share the same panel. Keep university data independent of the selection so a future catalog query can reuse the university record for the current locale.

[UniversityForum](../src/components/universities/UniversityForum.tsx) derives discussions separately. Changing the faculty updates its heading, count, bookmark and cards together. Browser Back restores focus to the program link for the originating history entry. The program return link also works on a fresh visit through `#program-{id}`.

Use [BookmarkButton](../src/components/ui/BookmarkButton.tsx) with an accessible name and no visible text. University and faculty headings and program cards use the borderless 24px ribbon, and program titles use a 32px ribbon that grows to 36px at 1024px. Both have 44px targets and visible keyboard focus. The filled ribbon represents a saved item.

| University | Tabs in design order | Programs in the initial view |
| --- | --- | --- |
| UNSA | ETF, ALU, EFSA, Pravo | 5 under ETF |
| IUS | FENS, FASS, LAW, FBA, FEDU, FMS | 7 under FENS |
| SSST | Medicina, Računarstvo, Ekonomija, Politologija | 5 under Medicina |
| IBU | Inženjerstvo, Ekonomija, Humanistika | 6 under Inženjerstvo |

The table records the Penpot examples. On the website, build the tabs from the selected university’s faculty records and derive the count from the selected faculty’s program list. UNSA and SSST show representative selections. In the IUS example, **VACD belongs under FASS** and the law faculty is labeled **LAW** (officially **FLW**). Use stable identifiers for selection so switching languages preserves the active faculty. [IUS study program catalogue](https://www.ius.edu.ba/bs/katalozi-studijskih-programa)

| Layout | Desktop | Mobile |
| --- | --- | --- |
| Content width | 1200 px at 1440 px | 350 px at 390 px, 320 px at 360 px |
| Faculty tabs | One row, 44 px high, 8 px gap | One row, 44 px high, 5 px gap, minimum 44 px target width |
| Program grid | Three equal columns, 12 px column gap, 8 px row gap | Two equal columns, 8 px gaps |
| Program cards | 50 px reference height, 16 px horizontal inset | 66 px reference height, 12 px horizontal inset |

Use the site’s `font-display` (Crimson Text) for headings and `font-sans` (Roboto) for tabs, counts and program names. Let longer program names wrap and let rows grow with translated text. Keep the forum and footer in document flow as the number of program rows changes. The mobile design leaves 48 px between the grid and the forum.

## Border and stroke tokens

Apply the smaller radius to the top-left and bottom-right corners and the larger radius to the opposite pair.

| Element | Smaller radius | Larger radius | Outline |
| --- | --- | --- | --- |
| Program card | `S_corner_B.borderRadius` · 8 px | `B_corner_B.borderRadius` · 24 px | `stroke.width.card` · 1.5 px, inner |
| Faculty tab | `S_corner_S.borderRadius` · 6 px | `B_corner_S.borderRadius` · 18 px | Same 1.5 px outline when inactive. Solid primary fill when selected. |

Penpot uses `color.border` in light mode and `color.border-1` in dark mode. The frontend’s `--color-sage` already resolves to the matching outline in both themes. Use `--color-surface` for card faces, the existing primary button palette for selected tabs, and `--radius-leaf` for the tab corners. Keep the 8/24 px card radius and 1.5 px width reusable in the theme layer. [Frontend theme tokens](../src/styles/global.css)

## Desktop dark

For each row in the Penpot reference table, pair the **Desktop 1440 · Light** board for layout and interaction with the **Mobile 390 · Dark** board for color. At 1440 px, use the 1160 px inner content area, side-by-side campus photo, facts and map panels, single faculty tab row and three-column program grid. Use the shared desktop header and footer with the app’s existing theme switch. [Penpot references](#penpot-references)

| Element | Dark theme treatment |
| --- | --- |
| Page and text | Use `--color-bg` (`#472D30`) for the page, `--color-text` (`#FFE1A8`) for headings and program names, and `--color-muted` (`#C9CBA3`) for field labels and program counts. |
| University cards, facts, map and program cards | Use `--color-surface` (`#5C3539`) with the 1.5 px `color.border-1` stroke (`--color-sage`, `#723D46`). Apply the card corner tokens above. |
| Directory filters | Use the primary button colors for the selected filter. Inactive filters use the secondary button palette, with a dark page fill, pale text and a pale outline. |
| Faculty tabs | Use the primary button fill (`#FFE1A8`) and text (`#472D30`) for the selected faculty. Inactive tabs use the card surface, muted text and the 1.5 px card stroke. Apply the 6/18 px tab corners in both states. |
| University forum | Match the dark detail board’s `#392529` section background, with thread cards on `--color-surface`. Define the section color in the theme layer so the forum can use one semantic background across themes. |

Use the existing `:root.dark` overrides. Switching themes should preserve the active directory filter, university, faculty and scroll position. [Frontend theme tokens](../src/styles/global.css)

## Acceptance checks

- Open all four universities from the directory, check the public/private filter and mobile expansion, and return through the detail page’s back link.
- Open two different university cards in succession. Verify that each URL contains its university slug and the same detail component renders the matching name, faculties, programs and forum. Reload the second URL, then try an unknown slug and verify the not-found state.
- At 1440 px, select the private-university filter and toggle dark mode. Verify the filtered results and selected control. Open IUS, select FASS and check the VACD card in the three-column grid. Toggle themes again and verify that FASS stays selected, keyboard focus is visible and the forum clears the final row.
- Switch faculties using touch and keyboard. Expose the selected tab and its associated panel to screen readers. On IUS, switch from FENS to LAW and back. Check each count against the returned programs and verify card contents, focus and scroll position.
- Check BS and EN at 360, 390 and 1440 px in light and dark themes. Check long labels, minimum touch targets and spacing before the forum. Put localized labels, counts and accessible names in the [BS](../content/locale/bs/) and [EN](../content/locale/en/) dictionaries.
- After code changes, run `npx @biomejs/biome ci .`, `npm run check` and `npm run build` from `frontend/`. Record results in the branch tracker. Developers handle commits and pushes.
