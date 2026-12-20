# Task 6 — Compare programs page

**Priority:** P1 · **Estimate:** 2–3 working days · **Branch:** `fix/P1-tasks`

Follow the [frontend guide](../AGENTS.md), [MVP blueprint](blueprint.md), [university handoff](Universities.md) and [priority queue](FrontendPriorityQueue.md).

## 1. Objective and agreed decisions

Build a responsive comparison page where guests and registered users can select two study programs across universities and faculties. Use the local catalog of 59 offerings, 17 faculties and four universities (UNSA, IUS, SSST and IBU).

| Decision | Behaviour |
| --- | --- |
| Selection | University → Faculty → Program |
| Desktop | Two side-by-side cards with inline dropdowns |
| Mobile and tablet | Stacked cards that collapse after selection |
| Sections | Overview, Study and admission, Advantages and disadvantages |
| Persistence | Current page only |
| Missing information | Existing localized unavailable messages |
| Verified insights | Accessible through individual program pages |
| Data source | Existing local catalog |

The catalog currently contains program names, institutional information and academic fields. Study facts, ECTS and pros/cons are unpopulated. Use populated fixtures in tests and display missing information in the live UI.

## 2. Page design

### Desktop (1024px and above)

Use the shared header and footer, existing 1200px content container, background pattern, typography and semantic theme tokens.

```text
  Compare programs
  Select two study programs to compare them side by side.

  ┌──────────────────────────────┐  ┌──────────────────────────────┐
  │ Program 1                    │  │ Program 2                    │
  │ University                   │  │ University                   │
  │ [ IUS                    ▾ ] │  │ [ UNSA                   ▾ ] │
  │ Faculty                      │  │ Faculty                      │
  │ [ FBA                    ▾ ] │  │ [ EFSA                   ▾ ] │
  │ Study program                │  │ Study program                │
  │ [ Economics              ▾ ] │  │ [ Economics              ▾ ] │
  │ View program ↗        Clear  │  │ View program ↗        Clear  │
  └──────────────────────────────┘  └──────────────────────────────┘

  Overview
  ┌──────────────────────────────────────────────────────────────┐
  │ University      │ IUS                   │ UNSA               │
  │ Faculty         │ FBA                   │ EFSA               │
  │ Institution     │ Private university    │ Public university  │
  └──────────────────────────────────────────────────────────────┘

  Study and admission
  ┌──────────────────────────────────────────────────────────────┐
  │ ECTS            │ Not yet available     │ Not yet available  │
  │ Annual tuition  │ Not yet available     │ Not yet available  │
  │ Study duration  │ Not yet available     │ Not yet available  │
  │ Language        │ Not yet available     │ Not yet available  │
  │ Entrance exam   │ Not yet available     │ Not yet available  │
  └──────────────────────────────────────────────────────────────┘

  Advantages and disadvantages
  ┌──────────────────────────────┐  ┌──────────────────────────────┐
  │ + Advantages                 │  │ + Advantages                 │
  │ − Disadvantages              │  │ − Disadvantages              │
  └──────────────────────────────┘  └──────────────────────────────┘
```

The wireframe illustrates existing Economics offerings. General navigation opens two empty selectors. Display all comparison sections in order on desktop.

### Mobile and tablet (360–1023px)

```text
  Compare programs

  ┌──────────────────────────────┐
  │ Program 1                    │
  │ Economics                    │
  │ IUS · FBA                    │
  │ View program ↗       Change  │
  │ Clear                        │
  └──────────────────────────────┘

  ┌──────────────────────────────┐
  │ Program 2                    │
  │ Economics                    │
  │ UNSA · EFSA                  │
  │ View program ↗       Change  │
  │ Clear                        │
  └──────────────────────────────┘

  [ Overview ] [ Study ] [ Pros / cons ]

  ┌──────────────────────────────┐
  │ Institution type             │
  │ 1 · IUS                      │
  │ Private university           │
  │ 2 · UNSA                     │
  │ Public university            │
  │ ≠ Different                  │
  └──────────────────────────────┘
```

- Show both selection cards above the comparison. Incomplete cards show all three dropdowns.
- Collapse a card after a complete selection. Change expands it and Cancel restores the previous selection.
- Keep both selectors available while switching categories. Start on Overview and show one category at a time.
- Stack values within each fact card and identify them by selection number and university abbreviation.
- Let long names and labels wrap within the viewport.

### Visual specifications

| Element | Mobile | Desktop |
| --- | --- | --- |
| Page title | 40px | 60px |
| Section heading | 27px | 34px |
| Card padding | 16px | 24px |
| Card gap | 12px | 24px |
| Dropdown height | 48px | 52px |
| Card border | 1.5px | 1.5px |
| Card corners | 8/24px | 8/24px |
| Interactive targets | At least 44 × 44px | At least 44 × 44px |

Reuse Crimson Text, Roboto, asymmetric card corners and light/dark tokens from `frontend/src/styles/global.css`.

## 3. Selection behaviour

Each side has independent cascading dropdowns.

| Action | Result |
| --- | --- |
| Select or change university | Clear dependent faculty and program, enable faculty selection |
| Select or change faculty | Clear dependent program, enable program selection |
| Select program | Complete selection |
| Clear | Reset that side only |
| Change on mobile | Expand the current selection |
| Cancel on mobile | Restore the selection from before editing |

- Disable dependent dropdowns until their parent is selected. Preserve catalog ordering and do not automatically select the first option.
- Use localized full university, faculty and program names, with faculty abbreviations where available.
- Allow programs from the same university or faculty. Disable the exact offering selected on the opposite side while allowing programs with identical names at different institutions.
- Update results automatically once both selections are valid. Preserve the opposite selection throughout changes.
- Show instructions when both selectors are empty, a prompt to complete the second selection when one is complete, and a localized explanation when a dropdown has no available options.
- Hide the comparison when either selected offering is incomplete or cleared.

Keep selections, active category and mobile editing state in component state. Theme changes and viewport changes preserve the comparison. Refreshing the page or leaving and revisiting it clears the comparison. Store no selections in browser storage, cookies, accounts or URL query parameters.

## 4. Comparison content

### Overview

| Fact | Source |
| --- | --- |
| Program name | Localized program name |
| University | Localized full university name |
| Faculty | Localized full faculty name |
| Institution type | Public/private enum and localized label |

Location and accreditation are deferred until current placeholders are replaced with verified information.

### Study and admission

Use the same fact order as the program detail page after Task 5.

1. ECTS
2. Annual tuition
3. Study duration
4. Teaching language
5. Entrance exam

Extract the ordered fact definitions into a shared frontend module for use by both pages.

### Advantages and disadvantages

Show each program's advantages and disadvantages separately, with the existing plus/minus styling and bullet lists. Use the localized pending-information message for missing or empty lists. Link to individual program pages for sourced insights.

### Difference highlighting

Use a subtle themed background, a ≠ indicator and a localized Different label.

| Values | Presentation |
| --- | --- |
| Both known and equal | Standard styling |
| Both known and different | Highlight with icon and text |
| One unknown | Show localized unavailable message for the missing value |
| Both unknown | Show localized unavailable message for both values |
| Advantages/disadvantages | Independent lists |

Compare ECTS numerically, institution type by its stable enum and localized strings after whitespace trimming and case normalization. Apply a difference highlight only when both values are available and unequal. Do not infer that a program, duration or tuition is better.

## 5. Routes and entry points

| Language | Route |
| --- | --- |
| Bosnian | `/compare` |
| English | `/en/compare` |

Create `frontend/src/routes/{-$locale}/compare.tsx` with localized loader data and page metadata, using the existing TanStack Start SSR layout and header/footer.

Add a secondary action below university and faculty information on the program detail page.

- BS — Uporedi ovaj program
- EN — Compare this program

On in-app navigation, pass the current offering via typed TanStack navigation state. Resolve its full university, faculty and program identifiers against the catalog, prefill Program 1 and consume this one-time intent. Program 2 remains empty. A direct visit, refresh or invalid intent opens an empty comparison. Preserve the existing bookmark workflow and faculty return link behaviour.

Verify the homepage CTA, desktop header and footer links. Add Compare after Universities in the mobile navigation menu. Use localized program detail links on each completed card, opening in a new tab with accessible new-tab wording so the comparison remains open.

## 6. Technical implementation

```text
ComparePage
├── Page heading and introduction
├── Program selectors
│   ├── ProgramSelector — Program 1
│   └── ProgramSelector — Program 2
├── ComparisonTabs — mobile only
└── ComparisonResults
    ├── Overview
    ├── Study and admission
    └── Advantages and disadvantages
```

Reuse the same selector component for both sides and the same resolved comparison data for desktop and mobile presentation.

### Types and data flow

Reuse `ProgramParams`, `ProgramDetailData`, `resolveProgram()` and `programLink()`. Add frontend-only types for partial selections, categories and ordered fact keys.

```typescript
type ProgramSelection = {
  uni?: string;
  faculty?: string;
  program?: string;
};

type ComparisonCategory = "overview" | "study" | "prosAndCons";

type ProgramFactKey =
  | "ects"
  | "tuition"
  | "duration"
  | "language"
  | "entranceExam";
```

Use the university slug, faculty ID and program slug together to identify offerings. Multiple offerings share a program slug (59 offerings and 50 distinct slugs). Keep catalog identity and bookmark keys stable in both languages.

```text
Local catalog → Localized selection options
                        ↓
               Program 1 + Program 2
                        ↓
                  Program resolver
                        ↓
                Comparison data model
                        ↓
                 Difference detection
                        ↓
               Responsive presentation
```

Keep data resolution and difference detection separate from components so the future comparison API can replace the local source. Build with strict TypeScript and existing dependencies.

### Localization

Create `frontend/content/locale/bs/compare.json` and `frontend/content/locale/en/compare.json`. Register the namespace using an English type import in `frontend/src/lib/locale.ts`. Reuse `programDetail` for shared study facts, unavailable messages and pros/cons, and `universityDetail` for institution types.

| Bosnian | English |
| --- | --- |
| Uporedi programe | Compare programs |
| Program 1 | Program 1 |
| Program 2 | Program 2 |
| Univerzitet | University |
| Fakultet | Faculty |
| Studijski program | Study program |
| Odaberi univerzitet | Select a university |
| Odaberi fakultet | Select a faculty |
| Odaberi program | Select a program |
| Pregled | Overview |
| Studiranje | Study |
| Prednosti i mane | Pros and cons |
| Različito | Different |
| Promijeni | Change |
| Ukloni | Clear |
| Pogledaj program | View program |

Supply both languages for instructions, statuses, errors, accessible labels, metadata and navigation actions. Verify dictionary key and placeholder parity.

## 7. Verification

### Accessibility

- Group each selector with a fieldset and meaningful legend. Provide visible labels for the native dropdowns.
- Use mobile tablist, tab and tabpanel semantics, arrow-key navigation, Home and End.
- Announce completed comparisons and selection changes using a polite live region.
- Restore focus to a meaningful control when a mobile selector collapses, reopens or cancels.
- Use semantic desktop tables with associated row and column headings. Provide visible keyboard focus, 44px touch targets, and text/icons alongside color.

### Functional tests

- Compare IUS Economics and UNSA Economics.
- Compare offerings from the same faculty and from different faculties within one university.
- Check duplicate prevention and selection replacement on either side.
- Confirm parent changes reset dependent fields and Clear preserves the other selection.
- Check all 59 offerings and locale-stable identity.
- Exercise missing, equal and different values with populated test fixtures.
- Verify program detail preselection, invalid intent, fresh load, refresh, route departure and localized detail links.
- Verify general navigation, guest access, keyboard navigation, mobile editing and focus restoration.
- Check SSR and hydration with concurrent localized requests.

### Responsive testing

Check 360, 390, 768, 1024 and 1440px in BS and EN and both themes. Inspect long program names, selector widths, expanded/collapsed cards, category tabs, row alignment, keyboard focus and horizontal page overflow.

Run from `frontend/`.

```sh
npx @biomejs/biome ci .
npm run check
node --test tests/*.test.mjs
npm run build
node --test tests/programs.ssr.mjs
git diff --check
```

Add comparison-specific unit and SSR regression coverage.

## 8. Implementation sequence

| Phase | Work | Estimate |
| --- | --- | ---: |
| 1 | Route, localization and shared data definitions | 2–3 h |
| 2 | Cascading selectors and selection state | 3–4 h |
| 3 | Desktop comparison presentation | 3–4 h |
| 4 | Mobile selection cards and category tabs | 3–4 h |
| 5 | Difference highlighting and program detail integration | 2–3 h |
| 6 | Accessibility, testing and documentation | 3–5 h |
| | **Total** | **16–23 h** |

Update the blueprint, university handoff and current branch tracker during implementation. Mark Task 6 complete in the master queue and task heading after verification passes. Task 5 remains partially complete, with its comparison entry point delivered as part of Task 6.

Future extensions include backend/API integration, persisted comparisons, shareable URLs, exports, rankings and comparisons of more than two programs.
