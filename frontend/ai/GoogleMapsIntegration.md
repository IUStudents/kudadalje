# P1 · Task 10 — Google Maps integration

**Status** — Layered onto `staging`'s live catalog (`PublicUniversityDetail`) and runtime config (`CAMPUS_MAPS_*`) 2026-12-26 · **Depends on** — [Task 9, completed](UniversityDetailLayout.md)

## Release record · 2026-12-26

- **Live catalog + runtime config:** [CampusOverview.tsx](../src/components/universities/CampusOverview.tsx) receives live `PublicUniversityDetail` coordinates and runtime `CampusMapsConfig` (`CAMPUS_MAPS_ENABLED`, `GOOGLE_MAPS_BROWSER_KEY`, `GOOGLE_MAPS_MAP_ID` from [campusMapsConfig.ts](../src/lib/campusMapsConfig.ts)).
- **1 pin synced to the active faculty tab:** `buildActiveMapSite` renders 1 pin synced to the active `?faculty=` tab for multi-location universities (UNSA) and the single campus pin for single-campus universities (IUS, SSST, IBU).
- **Auto-load, coral pin & click-to-directions:** [CampusMap.tsx](../src/components/universities/CampusMap.tsx) auto-loads after hydration (SSR stays free of provider scripts/iframes), displays KudaDalje's coral `PinElement` (`#E26D5C`), omits redundant Directions/entrance/address text from the card, and opens `pin.directionsUrl` in a new tab or the Google Maps mobile app when clicking the map or pin.
- **Light/Dark theme sync:** Subscribes to [theme.ts](../src/lib/theme.ts), passes `colorScheme: "LIGHT" | "DARK"` in [campusMaps.ts](../src/lib/campusMaps.ts), and preserves pan/zoom across Light ↔ Dark toggles. Importable Cloud Map Styles live at `frontend/config/google-maps/kudadalje-map-{light,dark}.json` (gitignored under `config/`).

## Release record · 2026-12-20

The [panel](../src/components/universities/CampusMap.tsx) is installed. The developer confirmed that no entrances or outlines are approved. Keep Task 10 open. The [branch tracker](kudadalje-agent-docs/progress/fix/P1-task10.md) records verification.

| University | Sites awaiting entrance review | Approved entrances | Approved outlines |
| --- | --- | ---: | ---: |
| UNSA | ETF, ALU, EFSA and Law teaching locations, including any separate sites | 0 | 0 |
| IUS | Ilidža campus public gate | 0 | 0 |
| SSST | Ilidža campus arrival road and gate | 0 | 0 |
| IBU | Ilidža campus entrance | 0 | 0 |

**Publishing data.** Add reviewed records to the [campus inventory](../src/data/campuses.ts) under the university slug. Both evidence records use `site` equal to `slug/id`. Supply a source document or URL, publication permission, reviewer, ISO review date and any required credit. Set `primary` only for a confirmed default. Leave `boundary` absent until the outline is separately approved. Use a dynamic import in `boundary.load` returning an `Outline` with the same site identifier, GeoJSON type and closed longitude/latitude rings. The [converter](../src/lib/campusBoundary.ts) checks the geometry on demand. Invalid or unavailable outlines leave the entrance visible. Verify the real site visually and check both walking and road access before publication.

**Configuration.** For Docker Compose and Node SSR, set `CAMPUS_MAPS_ENABLED`, `GOOGLE_MAPS_BROWSER_KEY` and `GOOGLE_MAPS_MAP_ID` at runtime in the gitignored root `.env` (documented with blank values in [.env.example](../../.env.example) and [frontend/.env.example](../.env.example)). For local `vite dev`, pass them in the shell environment or set `VITE_`-prefixed equivalents in `frontend/.env.local`. Set the flag to exactly `true` only after the reviews below. Blank settings leave embedding off. Verified external directions work independently.

**Local verification.** Biome, typecheck, 26 unit tests, production build, 15 SSR tests, whitespace and Compose configuration checks passed. Chrome passed the 128 university cases and 40 legal cases. Checked both languages, guest and demo bookmarks, directory returns, IUS faculty changes, deep links, focus restoration and native 200% zoom on the fallback layout. Reviewed light and dark captures. The [isolated Chrome test](../tests/campus.browser.mjs) exercises the real loader against an intercepted response and synthetic data. It covers activation, duplicate clicks, late responses, delayed outlines, multiple parcels, cleanup, offline and script failures, retry, quota, authentication and timeout. Run `node --test tests/campus.browser.mjs` with Playwright on `NODE_PATH` and Chrome installed.

**Staging only.** After an approved site and restricted staging configuration exist, set `CAMPUS_STAGING_URL` to its full HTTPS detail page and `CAMPUS_STAGING_ID` to the matching local campus ID. Run `node --test tests/campus.staging.mjs` separately with Playwright. This can incur a map load. It checks request timing, readiness and the directions target. Without a URL the test skips. Verify real marker placement, access, boundaries, attribution, keyboard exit, spoken announcements, touch, zoom, billing, request data and consent requirements manually before rollout.

## Student experience

A student can choose the right campus, see its verified area and open directions to a public entrance. The address and directions remain usable if the student skips the interactive map or Google cannot load it. Guests and demo accounts get the same experience.

Read the [frontend guide](../AGENTS.md), [blueprint](blueprint.md), [queue](FrontendPriorityQueue.md#10-google-maps-integration), [university handoff](Universities.md), [legal handoff](LegalPages.md) and active branch tracker before implementation. This plan covers the university detail route in BS and EN. Leave the directory, program links, API, database and account storage unchanged.

### Panel

```text
Campus map
Campus       [ Choose a campus           ▾ ]   only for multiple sites
             [ Selected campus address     ]
┌──────────────────────────────────────────┐
│ Loading the map connects to Google.      │
│           [ Load Google Maps ]           │
└──────────────────────────────────────────┘
Directions in Google Maps ↗
```

Keep the [Task 9 grid](../src/components/universities/CampusOverview.tsx), square or 4:3 photo and facts card. Replace only the map panel contents with a local `CampusMap` component. Keep the university-wide location in the facts card. Display the selected site's specific address beside its selector and avoid repeating an identical address for a single site.

- Keep the compact Task 9 placeholder when no site is available. For an interactive site, reserve a full-width canvas at least 240px tall on phones and desktop and 280px tall at 640–1023px. Keep controls and attribution inside the visible frame. Allow the row to grow. Check the narrowest 320px outer card and the 328px desktop card with padding.
- Use a labeled native select for multiple sites. Auto-select a sole site. For several sites, start with a prompt unless the university confirms a primary destination. Never choose the rectorate or the first record by accident.
- Keep selection local to the university. Preserve it across faculty, theme and width changes. Reset on university change. No new URL parameters, history entries, stored preferences or automatic faculty-to-campus mapping.
- Keep touch targets at least 44 × 44px. Use cooperative gestures, keyboard navigation and a visible focus ring. Keep the external link outside the canvas. Announce state changes through a polite status region. Keep focus stable through loading and move it to a meaningful target if a control disappears.

## 1. Verify the campus inventory first

The [catalog](../src/data/universities.ts) has a placeholder for UNSA and only Ilidža, Sarajevo for the other three. These official sources provide starting points for verification. **No entrance coordinate or boundary has been approved in this plan.**

| University | Official starting point | Verification needed |
| --- | --- | --- |
| UNSA | [UNSA locations](https://www.unsa.ba/lokacije-unsa) | Inventory the sites relevant to the listed faculties. Distinguish teaching sites from administrative offices. Verify each visitor entrance separately. |
| IUS | [Campus address](https://www.ius.edu.ba/en/contact) · Hrasnička cesta 15 | Confirm the public gate and the extent of campus land. |
| SSST | [Campus information](https://ssst.edu.ba/en/page/ssst-kampus/15) · Hrasnička cesta 3a | Confirm the correct access road, entrance and campus outline. |
| IBU | [Contact address](https://www.ibu.edu.ba/contact-us) · Francuske revolucije bb | Confirm an exact entrance and distinguish the campus footprint from neighboring sites. |

Use a typed local collection keyed by stable university slug. Keep geometry outside the shared directory data and load detailed outlines only on demand. For each publishable site record the following.

| Field | Rule |
| --- | --- |
| `id`, `name`, `address` | Stable campus ID within the university. Author names and addresses in BS and EN with the same ID. |
| `entrance` | Verified public arrival point as numeric WGS84 `lat` and `lng`. Check the destination on foot and by road where applicable. |
| `boundary` | Optional approved polygon or multipolygon. Preserve separate parcels and holes. Document the coordinate order and convert GeoJSON longitude/latitude exactly once. |
| Evidence | Track source URL or document, permission to publish, verification date and reviewer separately for the entrance and the boundary. Record any required credit. |

Use university-supplied or appropriately licensed spatial data. Reject invalid coordinates, duplicate IDs, degenerate or self-intersecting rings and mismatched sites. Review outlines visually against the intended property. Never trace Google imagery, geocode a municipality, approximate the campus with a radius or use a polygon center as a directions destination. Keep synthetic geometry in tests only.

A verified entrance can ship with a point and directions while boundary review continues. Record outstanding outlines explicitly. A point-only release is partial delivery of the [queue requirement](FrontendPriorityQueue.md#10-google-maps-integration).

## 2. Loading and fallback behavior

Use the [Maps JavaScript API](https://developers.google.com/maps/documentation/javascript/load-maps-js-api) for interaction, [advanced markers](https://developers.google.com/maps/documentation/javascript/advanced-markers/start) for entrances and [polygons](https://developers.google.com/maps/documentation/javascript/shapes) for approved areas. Use an independent [Maps directions URL](https://developers.google.com/maps/documentation/urls/get-started) so navigation works without loading the SDK or using an API key.

| State | What the student sees and what the app does |
| --- | --- |
| No verified entrance | Existing translated unavailable panel. No directions, load control or provider request. |
| Multiple sites, none selected | Show the chooser. Wait for a destination before enabling actions. |
| Entrance ready, embed off or unconfigured | Show the address, unavailable message and directions. Skip the SDK. |
| Ready to load | Show the address, short third-party notice, Load button and directions. No automatic load on page view, scroll, hover, theme or faculty change. |
| Loading | Keep directions visible and prevent duplicate activation. Report progress and bound the wait, initially 10 seconds. |
| Loaded | Mark the selected entrance. Fit verified parcels and entrance with padding. Without an outline, center on the entrance and label it as a point. |
| Offline, blocked, timed out or rejected | Restore the local message and directions. Offer manual retry for recoverable failures. Suppress retry loops for invalid credentials, billing or quota errors. |

Build `https://www.google.com/maps/dir/?api=1&destination=LAT%2CLNG` using `URL` and `URLSearchParams`. Source both numbers from the selected entrance. Omit origin and travel mode. Never request device location or send profile, quiz, faculty or bookmark data. Use a normal external anchor with `target="_blank"`, `rel="noopener noreferrer"` and a localized new-tab cue.

### React and SSR

1. Render the local state on the server and on first hydration. Keep the existing route loader and `universityDetail` namespace. No provider script, iframe, preconnect or browser globals during SSR.
2. After explicit activation, dynamically import a small client module wrapping `@googlemaps/js-api-loader`. Use strict Google Maps typings. Configure `setOptions` once per document, then share the pending `importLibrary` calls for `maps` and `marker`. Request [language](https://developers.google.com/maps/documentation/javascript/localization) `bs` or `en` and region `BA`. Use a full document navigation if switching an already initialized SDK to another language.
3. Create one map per activated panel. Update the marker, overlays, bounds and link together on campus changes. Remove old shapes before showing the next site. Preserve manual pan and zoom through theme changes. Style local controls with existing tokens and keep provider attribution unobstructed.
4. Catch script rejection and [authentication failures](https://developers.google.com/maps/documentation/javascript/events#auth-errors), and handle a map that never becomes usable. Clear timers and listeners, detach overlays and invalidate late results on selection changes or unmount. A delayed response must never overwrite a different university. Avoid duplicate initialization under React Strict Mode.

## 3. Localized copy

Extend `campusMap` in [Bosnian](../content/locale/bs/universityDetail.json) and [English](../content/locale/en/universityDetail.json). Preserve `title` and `unavailable`. Use matching placeholders and keys for visible and accessible text.

| Key | Bosnian | English |
| --- | --- | --- |
| `site` | Kampus | Campus |
| `choose` | Odaberite kampus | Choose a campus |
| `notice` | Učitavanjem mape povezujete se s Googleom. | Loading the map connects you to Google. |
| `load` | Učitaj Google Maps | Load Google Maps |
| `loading` | Mapa se učitava… | Loading map… |
| `ready` | Mapa je učitana. | Map loaded. |
| `error` | Mapa se nije učitala. | The map could not load. |
| `retry` | Pokušaj ponovo | Try again |
| `entrance` | Ulaz u kampus · {campus} | Campus entrance · {campus} |
| `directions` | Upute do kampusa na Google mapama | Directions in Google Maps |
| `newTab` | Otvara se u novoj kartici | Opens in a new tab |

## 4. Configuration, costs and privacy

**Deployment.** Use runtime environment variables `CAMPUS_MAPS_ENABLED` (default off), `GOOGLE_MAPS_BROWSER_KEY` and `GOOGLE_MAPS_MAP_ID` on the frontend container (loaded on the server from `.env`, not compiled via Dockerfile `ARG`s). Document local setup with blank values. Require a JavaScript map ID for advanced markers. Keep real keys out of source, screenshots, test logs and sample files. A browser key is visible to visitors once loaded. Restrict each environment's key to its intended website origins and the Maps JavaScript API using [Google's key guidance](https://developers.google.com/maps/api-security-best-practices). Keep production, staging and localhost separate.

**Billing.** The project owner enables [billing and the Maps JavaScript API](https://developers.google.com/maps/documentation/javascript/usage-and-billing), assigns an alert recipient and chooses quotas before live testing. Avoid Places, Geocoding, Routes and Street View calls. Disable the Street View control. Monitor map constructions and actual Cloud usage. [Alerts-only budgets](https://docs.cloud.google.com/billing/docs/how-to/budgets) warn about spending without enforcing a hard ceiling.

The [global Dynamic Maps price list](https://developers.google.com/maps/billing-and-pricing/pricing) reviewed on 2026-12-20 shows 10,000 free monthly events and USD 7 per 1,000 in the first paid tier through 100,000. For example, 50,000 detail visits at 30% activation with one map load each yield 15,000 loads, about USD 35 if the full allowance is available. Recheck actual account usage, region, pricing and taxes before rollout. [Directions links](https://developers.google.com/maps/documentation/urls/get-started) carry no Maps Platform usage charge.

**Privacy.** Before enabling live maps, review [Google's Maps JavaScript API policies](https://developers.google.com/maps/documentation/javascript/policies), including attribution and incorporation of the applicable Google terms and privacy policy into the site's public documents. Inspect real requests, cookies, storage and referrers on staging. Update `privacy.json` under `third-parties` and `terms.json` under `external-services` in both languages, with revision dates and the [legal inventory](LegalPages.md). Explain separately what happens on loading the map and on opening directions.

The existing [cookie preferences](../src/components/cookies/CookiePreferences.tsx) cover analytics and marketing. Neither setting grants permission to load Maps. Keep activation local to the visit. Have the privacy reviewer determine whether additional consent, withdrawal or storage controls are required before launch. If unresolved, leave embedding disabled. Distinguish existing Google Fonts traffic from Maps traffic in tests.

## 5. Delivery and acceptance

| Phase | Deliverable | Estimate |
| --- | --- | ---: |
| 1 | Check source records, type and validate campus data, build directions URLs | 1–2 h |
| 2 | Implement bilingual selector, accessible states, responsive canvas and fallback | 2–3 h |
| 3 | Integrate the loader, marker, boundaries, camera, errors and cleanup | 2–4 h |
| 4 | Wire build configuration, verify restrictions and update disclosures | 1–2 h |
| 5 | Run automated and live checks, review screenshots and update handoff | 2–5 h |
| | **Total engineering time** | **8–16 h** |

Allow separate time for sourcing and licensing boundaries, Cloud provisioning, policy review and any required consent changes. Start with synthetic fixtures and a fake provider while those inputs are pending.

### Acceptance checklist

- [x] Add unit cases for zero, one and multiple sites, invalid geometry, coordinate order, independent entrance and outline evidence, and encoded destination URLs. Extend the exact key list in [programs.test.mjs](../tests/programs.test.mjs) and verify placeholder parity.
- [x] Update [programs.ssr.mjs](../tests/programs.ssr.mjs) to check each local state. Keep the static fallback free of focusable controls when there is no destination. Allow only intended actions for verified sites. Retain concurrent BS/EN coverage, unknown slugs and the ban on provider scripts and iframes in SSR.
- [x] Run the [128-case browser matrix](../tests/universities.browser.mjs) across all universities, languages, themes and widths. Keep its external-request guard. Use a fake loader to verify zero Maps calls before activation, one initialization on repeated clicks, rapid campus changes, failures, retry, offline mode, navigation during loading and cleanup.
- [ ] Verify directory return, guest and saved bookmarks, theme and resize, FENS → LAW → FENS and both localized versions of `/universities/ius?faculty=fba#program-ekonomija`. Check focus below the fixed header after returning from a program, including when the panel height changes.
- [ ] Check 360px touch scrolling, 200% zoom, long campus names, keyboard exit from the map, live screen-reader announcements, attribution visibility and light/dark screenshots. Directions must stay reachable when the SDK fails.
- [ ] Run a separate opt-in staging smoke test with restricted credentials. Confirm the selected marker, licensed outlines, directions destination on mobile and desktop, real provider errors, disclosures, request timing and usage. Keep real credentials and billable loads out of ordinary CI.
- [ ] Record coverage by university and site, including any missing boundaries. Update the queue, blueprint, university and legal handoffs and branch tracker. Close Task 10 only after the agreed live coverage is verified or remaining sites are explicitly deferred.

Run from `frontend/` and record each result with Europe/Sarajevo time in the active branch tracker.

```sh
npx @biomejs/biome ci .
npm run check
node --test tests/*.test.mjs
npm run build
node --test tests/*.ssr.mjs
git diff --check
```

For Chrome, start the production build with `npm run start` and run `node --test tests/universities.browser.mjs` in another terminal with Playwright on `NODE_PATH`.

**Rollout and rollback.** Enable one verified staging site first, then test a multi-site university. Expand only after the data, privacy and billing checks pass. If the provider fails or costs spike, rebuild and deploy with embedding disabled. Keep independently verified directions and addresses available. Withdraw an incorrect destination from both the marker and the link.
