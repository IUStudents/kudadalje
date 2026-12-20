# P1 · Task 9 — University detail layout

**Status** — Completed 2026-12-20 · **Estimate** — 4–6 working hours · **Next** — [Task 10, Google Maps](GoogleMapsIntegration.md)

## Goal

Help a student identify the university, read its basic facts and find the future campus map in one glance. At desktop sizes, show a square campus photo on the left, the facts in the middle and a clearly labeled map placeholder on the right. Keep the path to faculties and programs short on a phone.

Use one responsive overview for UNSA, IUS, SSST and IBU. Guests and signed-in visitors see the same university information. Existing bookmark behavior stays in place.

Read the [frontend guide](../AGENTS.md), [blueprint](blueprint.md), [priority queue](FrontendPriorityQueue.md#9-x-university-detail-layout), [university handoff](Universities.md) and current branch tracker before implementation. The [Penpot references](Universities.md#penpot-references) show the previous two-panel layout. Reuse their typography, colors and component styling. The three-panel arrangement below is implemented in [CampusOverview](../src/components/universities/CampusOverview.tsx).

## Baseline and boundaries

- The [detail route](../src/routes/%7B-$locale%7D/universities/$uni.tsx) loads `profile` and `universityDetail`, resolves the locale and validates `?faculty=`. Preserve its metadata, URL contract and unknown-university view.
- [UniversityDetail](../src/components/universities/UniversityDetail.tsx) owns the back link, full name, compact bookmark, overview, program focus restoration and forum placement. Replace only the overview between the title row and [FacultyPrograms](../src/components/universities/FacultyPrograms.tsx).
- Before Task 9 the desktop photo was 264px high beside a 436px facts card, separated by 32px. At 1440px the [container](../src/components/ui/Container.tsx) provides 1160px after gutters, giving the photo roughly 692 × 264px. Below 1024px it was a 170px-high strip above the facts.
- The [local catalog](../src/data/universities.ts) contains no photo URLs, coordinates or campus boundaries. UNSA has a placeholder address. The three private universities list Ilidža, Sarajevo. All four accreditation fields contain placeholders. Preserve those values and avoid implying verification.
- Keep the directory, global theme, forum, account flows, API, database and dependencies unchanged. No image editor, uploaded assets, map provider, geocoding, directions, analytics or cookie changes in this task.

## Responsive layout

Retain the fixed header, existing top padding, localized back link, one full-name `h1` and compact university bookmark. Allow the name to wrap independently of the 44 × 44px bookmark. Keep the overview in the existing container with 20px gutters and a 1200px maximum outer width.

### Desktop · 1024px and above

```text
‹ All universities
International University of Sarajevo                         [bookmark]

┌───────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐
│                   │  │ Private university   │  │                      │
│                   │  │                      │  │       pin icon       │
│   Campus photo    │  │ Campus location      │  │      Campus map      │
│      1 : 1        │  │ Ilidža, Sarajevo     │  │    Map unavailable   │
│                   │  │ ──────────────────── │  │                      │
│                   │  │ Accreditation        │  │                      │
│                   │  │ [status and source]  │  │                      │
└───────────────────┘  └──────────────────────┘  └──────────────────────┘

Faculties and programs
[existing faculty tabs and program cards]
```

Use a three-column grid with 24px gaps. Set the photo track to `clamp(280px, 25vw, 312px)` and split the remaining width equally between two `minmax(0, 1fr)` tracks. Keep the square photo aligned to the top. Stretch the facts and map to the row height. If text grows taller than the photo, let the row grow and keep the photo square. Never truncate a location or accreditation value.

### Tablet and wide phones · 640–1023px

```text
‹ All universities
University name                              [bookmark]

┌─────────────────┐  ┌────────────────────────────────┐
│                 │  │ Institution type               │
│   Campus photo  │  │ Campus location and value      │
│      1 : 1      │  │ Accreditation and value        │
└─────────────────┘  └────────────────────────────────┘
┌─────────────────────────────────────────────────────┐
│             Campus map · unavailable                │
└─────────────────────────────────────────────────────┘

Faculties and programs
[existing faculty dropdown]
```

Use two columns with a 20px gap. Set the photo width to `clamp(224px, 40%, 320px)` of the inner container and give facts the remaining space. Span the map across both columns in a second row with a 160px minimum height. The faculty selector still changes to tabs only at 1024px.

### Phones · 360–639px

```text
‹ All universities
University name           [bookmark]

┌──────────────────────────────────┐
│         Campus photo 4 : 3       │
└──────────────────────────────────┘
┌──────────────────────────────────┐
│ Institution type                 │
│ Campus location and value        │
│ Accreditation and value          │
└──────────────────────────────────┘
┌──────────────────────────────────┐
│     Campus map · unavailable     │
└──────────────────────────────────┘

Faculties and programs
[existing faculty dropdown]
```

Use one column in document order, 16px gaps and a 128px minimum map height. A 4:3 photo keeps the address closer to the title on small screens. At 360px the photo is 320 × 240px. Do not collapse or hide the facts or require a tap to reveal the location.

### Measurement targets

Measurements are in CSS pixels with default font settings. Allow subpixel rounding and taller rows when labels wrap.

| Viewport | Inner width | Photo | Facts width | Map width | Gap |
| ---: | ---: | --- | ---: | ---: | ---: |
| 360 | 320 | 320 × 240 | 320 | 320 | 16 |
| 390 | 350 | 350 × 262.5 | 350 | 350 | 16 |
| 640 | 600 | 240 × 240 | 340 | 600 | 20 |
| 768 | 728 | 291.2 × 291.2 | 416.8 | 728 | 20 |
| 1024 | 984 | 280 × 280 | 328 | 328 | 24 |
| 1440 | 1160 | 312 × 312 | 400 | 400 | 24 |

Keep 24px between the title row and overview, increasing to 32px at desktop. Keep the faculty heading’s existing 48px top margin, increasing to 64px at desktop. Avoid adding another margin beneath the overview.

## Implementation details

### Component and data flow

1. Extract a presentational `CampusOverview` alongside `UniversityDetail`. Pass the resolved `University`, route `locale` and `Translations<"universityDetail">["universityDetail"]` copy. Move the existing location, accreditation and institution type selection into it. Leave heading and program focus hooks in the parent.
2. Render photo, facts and map once, in that order. Use Tailwind v4 grid utilities, `min-w-0` and natural wrapping. No viewport JavaScript, extra loaders, client effects, duplicate mobile markup or new router subscriptions.
3. Keep the existing `universityDetail` namespace and add the two map labels in both [Bosnian](../content/locale/bs/universityDetail.json) and [English](../content/locale/en/universityDetail.json). The current English type import already covers this namespace. Keep catalog values, slugs, faculty IDs, program anchors and bookmark keys unchanged.
4. Keep the shared photo and map presentation local to this overview. Task 10 can replace the contents of the map panel without moving the facts or changing the parent route. No new public types, network calls, environment variables or storage keys.

### Campus photo

- Retain the current decorative 40px image icon with `aria-hidden="true"` and the existing localized `campusPhoto` caption. Center both within the frame. Use `bg-campus-photo`, `text-campus-caption`, `rounded-campus` and `overflow-hidden`.
- Reserve size with CSS aspect ratios during SSR. Ensure the photo never stretches when facts wrap. Keep the placeholder static and out of the keyboard order.
- **Future real photos.** Fit the same frame with `width: 100%`, `height: 100%`, `object-fit: cover` and centered positioning. Cropping may remove edges. Keep the important building or entrance within the central square of the chosen source, preview both ratios, and reject a crop that obscures the subject. Use meaningful localized alternative text when the image adds information. Fall back to the same placeholder on missing or failed media without moving the page. Implement the image path and any focal-point controls when approved assets are available.

### Basic information

- Retain the badge and both label/value pairs. Apply `data-type={university.type}` to the badge so the existing private style works as it does in [UniversityDirectory](../src/components/universities/UniversityDirectory.tsx). Keep the translated type visible in both themes.
- Use one `dl` with two grouped `dt` and `dd` pairs for location and accreditation. Use a sage border between groups. Keep labels at 14px in muted text and values at 18px in normal text. Use 20px inner padding below desktop and 24px at desktop.
- Reuse the [theme tokens](../src/styles/global.css) for the surface, 1.5px sage outline and asymmetric 8/24px corners. Preserve public and private badge colors and campus ink in dark mode. Use no fixed text heights or ellipses.

### Map placeholder and Task 10 boundary

Show a centered, decorative 32px outline location pin, a visible bold label and a short muted availability message. Use the same surface, outline, corners and padding as the facts card. Use a small inline SVG with `currentColor` and `aria-hidden="true"`. The text must communicate the complete state on its own.

| Dictionary key | Bosnian | English |
| --- | --- | --- |
| `campusMap.title` | Mapa kampusa | Campus map |
| `campusMap.unavailable` | Mapa trenutno nije dostupna. | The map is currently unavailable. |

Use ordinary static text. Omit interactive roles, disabled controls, links, loading indicators, fake tiles and fabricated coordinates. Keep the address in the facts card. Do not infer a campus location from the city or municipality. Task 10 owns verified campus data, multiple locations, map dimensions for interaction, loading and failure states, directions, provider configuration, costs and privacy review.

## Verification and acceptance

### Automated checks

- Extend the existing Node SSR coverage for concurrent BS and EN requests to `/universities/{unsa,ius,ssst,ibu}` and the corresponding `/en` URLs. Assert HTTP 200, localized title and full name, one overview in source order, expected type badge, both description pairs and translated map text. The unknown slug must retain the existing missing-university view without an overview.
- Compare both dictionaries for matching map keys and nonempty labels. Assert the placeholder has no focusable descendants, iframe or map-provider script. Preserve existing program return, bookmark and comparison tests.
- In the production browser, check the computed photo ratio, number of columns, gap and map span before and after crossing the breakpoints. Check horizontal overflow and confirm no map network requests on load, scrolling, theme changes or faculty selection.

### Browser matrix

Run the four universities in BS and EN, light and dark, at 360, 390, 768, 1024 and 1440px. This gives **80 baseline combinations**. Add focused checks at 639/640 and 1023/1024px. Capture representative phone, tablet and desktop screenshots.

| Scenario | Expected result |
| --- | --- |
| UNSA and a private university | Correct badge text and colors, existing location and accreditation, no invented address or source |
| SSST title and long test values | Heading wraps beside bookmark, facts grow, photo keeps its ratio, no clipping at 200% zoom |
| Keyboard, touch and screen reader | Back link and bookmark remain reachable, 44px targets, correct label/value announcements, no placeholder tab stops |
| Guest and demo profile | Guest bookmark opens the existing localized sign-in flow. A demo account can save and remove the same university. |
| IUS deep link | Open `/en/universities/ius?faculty=fba#program-ekonomija`. Confirm FBA, program focus and visibility below the fixed header. Repeat in BS and return from program detail. |
| Faculty selection | Switch FENS → LAW → FENS. Repeating a selection does nothing. Invalid IDs fall back to FENS. Keep history, scroll position and existing selection isolation. |
| Theme and resize | Keep the selected faculty and saved state. Switching theme alone preserves reading position. The forum and footer follow the final program row. |
| Direct visit, reload and directory navigation | Correct university content and language, no hydration errors, working back link and unchanged unknown-slug state |

Run from `frontend/` after implementation and record each result in the active branch tracker.

```sh
npx @biomejs/biome ci .
npm run check
node --test tests/*.test.mjs
npm run build
node --test tests/*.ssr.mjs
git diff --check
```

## Delivery sequence

| Phase | Work | Estimate |
| ---: | --- | ---: |
| 1 | Capture the existing desktop and mobile layout, faculty deep link and bookmark behavior | 20–30 min |
| 2 | Extract the overview and implement the responsive grid and photo frames | 60–90 min |
| 3 | Correct badge and facts semantics, add the bilingual map placeholder and theme styling | 40–60 min |
| 4 | Add SSR and translation assertions, run responsive and interaction checks, fix regressions | 90–135 min |
| 5 | Run final checks, update documentation and record the Task 10 handoff | 30–45 min |
| | **Total** | **4–6 hours** |

## Verification record · 2026-12-20

- [x] Biome CI, typecheck, 23 unit tests, production build, 14 SSR tests and whitespace checks passed.
- [x] Chrome passed all 80 baseline combinations and another 48 at 639, 640 and 1023px. Reviewed phone, tablet and desktop captures. The automated matrix blocks remote fonts and checks for unexpected external requests.
- [x] Checked keyboard and touch navigation, 44px targets, guest login, demo save and removal, theme changes, resizing, directory navigation, reloads, invalid selections, IUS program focus and return, forum placement and unknown URLs. No map requests or hydration errors appeared. Long SSST test values wrapped at native 200% Chrome zoom in BS and EN.
- [x] Chrome’s accessibility tree exposed both terms and definitions in order. Tab moved from the bookmark to the faculty selector.
- [x] Updated the [blueprint](blueprint.md), [university handoff](Universities.md), [queue](FrontendPriorityQueue.md) and branch tracker. Task 10 remains open for verified campus data and interactive maps.

**Separate accessibility follow-up.** Verify spoken labels and values with a live screen reader. The automated tree checks do not cover speech output.

To repeat the layout matrix, start the production build with `npm run start` from `frontend/` and run `node --test tests/universities.browser.mjs` with Chrome installed and Playwright available on `NODE_PATH`. Set `BASE_URL` for a custom preview origin and `SCREENSHOTS` for optional IUS captures.
