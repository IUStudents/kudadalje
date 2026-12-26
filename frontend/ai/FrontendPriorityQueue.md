# KudaDalje.info — Frontend priority queue

## Strategy

**Staging review · 25 December 2026.** Prioritize the [MVP student journey](OneWeekMVPDeliveryPlan.md#2-what-actually-needs-finishing). The numbered queue tracks the original UI tasks. A checked task can still depend on local data.

- Registration, signup verification, login, dashboard activity reads and settings are connected. Verify real email delivery, finish email-change confirmation and complete [dashboard acceptance](DashboardTabPlan.md).
- Review the [draft catalog](../../backend/prisma/catalog/README.md) and enforce publication rules. Connect the program directory, [search](../../backend/ai/kudadalje-agent-docs/progress/feat/catalog-search-plan/catalog-search-plan.md), details and comparison.
- Add persistent bookmark writes. Dashboard bookmark reads already use the API. The quiz and survey still need server integration. Check forum publication on staging.

The phase totals below cover the original UI scope. Task 14’s revised estimate includes API integration and testing.

| Priority | Focus | Estimated time |
| --- | --- | --- |
| 🔴 P0 | Immediate fixes and shared UI improvements | 1–2 days |
| 🟠 P1 | Core MVP functionality | 5–9 days |
| 🟡 P2 | Sharing and community features | 4–7 days |
| 🔵 P3 | Administration and content management | 9–16 days |

**Total estimated frontend effort is 19–34 working days.** Estimates include focused development and testing with reasonably settled designs. Full backend integration, final legal review, verified catalog content and external service configuration are excluded. Administration carries the most uncertainty.

## Master priority queue

| # | Task | Priority | Estimated time |
| ---: | --- | :---: | ---: |
| 1 | [x] Faculty navigation optimization | 🔴 P0 | 2–4 h |
| 2 | [x] Homepage header search icon | 🔴 P0 | 15–30 min |
| 3 | [x] Search clear button styling | 🔴 P0 | 30–60 min |
| 4 | [x] Bookmark redesign | 🔴 P0 | 2–4 h |
| 5 | [x] Program detail page redesign | 🟠 P1 | 1–2 days |
| 6 | [x] Compare page | 🟠 P1 | 2–3 days |
| 7 | [x] Privacy Policy | 🟠 P1 | 3–5 h |
| 8 | [x] Terms of Use | 🟠 P1 | 2–4 h |
| 9 | [x] [University detail layout](UniversityDetailLayout.md) | 🟠 P1 | 4–6 h |
| 10 | [Google Maps integration](GoogleMapsIntegration.md) | 🟠 P1 | 1–2 days |
| 11 | [x] [Quiz PDF and PNG export](QuizResultsExport.md) | 🟡 P2 | 1–2 days |
| 12 | [x] [Forum question submission](ForumQuestions.md) | 🟡 P2 | 1–2 days |
| 12.5 | [x] [Edit and delete forum questions](Step12.5.md) | 🟡 P2 | 4–6 h |
| 13 | [x] [Forum comments and replies](ForumReplies.md) | 🟡 P2 | 5–7 days |
| 14 | [x] [Upvotes and downvotes](ForumVoting.md) | 🟡 P2 | 2–3 days |
| 15 | Administrative architecture | 🔵 P3 | 1–2 days |
| 16 | Admin panel | 🔵 P3 | 4–7 days |
| 17 | Moderator panel | 🔵 P3 | 1–2 days |
| 18 | Inline content editing | 🔵 P3 | 3–5 days |

**P0 completed on `fix/queue`.** See the [branch tracker](kudadalje-agent-docs/progress/fix/queue.md) for performance measurements and verification. Tasks 5–9 are complete. Task 10 has a tested frontend with live coverage pending. Tasks 11, 12 and 12.5 are complete. Tasks 13 and 14 passed local integration. Staging and manual screen-reader review remain open. Tasks 15–18 remain queued. The [legal page follow-ups](LegalPages.md#follow-up-checks) are tracked separately.

## Phase 1 — Fixes and shared UI improvements

**🔴 P0 · 1–2 working days**

### 1. [x] Faculty navigation optimization

**2–4 hours**

The faculty panel updates `?faculty=` only when the selection changes. In ten production switches the panel rendered ten times with no university renders, forum recalculations, route loader calls or network requests.

- Eliminate redundant work and make faculty switching feel instantaneous.
- Preserve direct links, browser navigation, scroll position and keyboard focus when returning from a program.
- Keep the university data reusable across faculty selections when the API is connected.

This establishes predictable navigation for university and program pages before comparison work begins.

### 2. [x] Homepage header search icon

**15–30 minutes**

Hide the header search icon on both `/` and `/en`, where the hero already contains a search bar. Keep the icon on Universities, About, Quiz and other pages at the existing responsive breakpoints.

### 3. [x] Search clear button styling

**30–60 minutes**

Style the search input's clear button (×) using the project palette. Include hover, focus and pressed states in both themes. Check consistent behavior across browsers so future search fields can reuse the component.

### 4. [x] Bookmark redesign

**2–4 hours**

Refine the shared `BookmarkButton` icon, placement and interaction feedback.

- Make saved and unsaved states easy to distinguish.
- Improve guest sign-in behavior and accessible labels.
- Keep university, faculty and program controls consistent.
- Review how saved items appear in the dashboard.

Finish this before the program redesign so the new control can be reused there and on the comparison page.

## Phase 2 — Complete the core MVP

**🟠 P1 · 5–9 working days**

### 5. [x] Program detail page redesign

**1–2 days**

Improve the hierarchy and spacing of tuition, duration, teaching language and entrance requirements. Refine the presentation of advantages, disadvantages and verified insights. Include the redesigned bookmark control and a clear way to start a comparison.

The approved redesign removes the category above the title and adds ECTS first in the study facts. Task 6 adds the comparison link.

### 6. [x] Compare page

**2–3 days · Builds on Task 5**

See the [Task 6 implementation plan](Compare.md) for the agreed layout, selection behaviour, data flow and acceptance tests.

The homepage, header, mobile menu and footer link to the localized comparison page. Students can also start from a program detail page with Program 1 preselected.

- Let students choose and replace either program without restarting.
- Show tuition, duration, teaching language, entrance requirements and other relevant facts.
- Highlight meaningful differences using text or icons alongside color.
- Link each selection to its corresponding program page.
- Show programs side by side on desktop. On mobile, retain both selectors, use category tabs and stack the values vertically.

Start with the local catalog. Clearly mark missing information and keep the page ready for the comparison API.

### 7. [x] Privacy Policy

**3–5 hours**

The [Privacy Policy](LegalPages.md#task-7--privacy-policy) at `/privacy` and `/en/privacy` describes the current demo. Visitors can read it before choosing cookie preferences. Verify the wording against deployed services and complete legal review before production publication.

### 8. [x] Terms of Use

**2–4 hours · Reuses Task 7**

The [Terms of Use](LegalPages.md#task-8--terms-of-use) at `/terms` and `/en/terms` reuse the Privacy layout. The localized footer links both documents and opens Cookie Settings.

**Deferred work.** [Registration integration](LegalPages.md#routing-localization-and-footer) is deferred to a separately authorized task. Keep Login, Register and the existing checkbox unchanged.

### 9. [x] University detail layout

**4–6 hours**

The [campus overview](UniversityDetailLayout.md) shows the photo placeholder, university facts and a localized map availability message. On tablets the map spans the second row. On phones the three panels stack. The plan includes photo cropping rules and verification results.

### 10. Google Maps integration

**1–2 days · Builds on completed Task 9**

The bilingual map panel and directions are implemented. UNSA, IUS, SSST and IBU remain unavailable until public entrances are approved. Embedding defaults off. Outstanding work includes licensed outlines, provider setup, privacy review and live verification.

See the [Task 10 implementation plan](GoogleMapsIntegration.md) for campus verification, on-demand loading, directions, billing, privacy and release checks.

Add an interactive map centered on the appropriate campus. Highlight the university area using verified geographical boundaries and offer a way to open directions in Google Maps.

- Support multiple campus locations where applicable.
- Provide loading, unavailable and fallback states.
- Load maps only when needed to reduce requests and costs.
- Address Google Maps credentials, billing, campus boundaries and privacy behavior during planning.

## Phase 3 — Sharing and community features

**🟡 P2 · 4–7 working days**

### 11. [x] Quiz results sharing and export

**1–2 days**

The quiz and dashboard use the same [sharing dialog and exports](QuizResultsExport.md).

```text
Share results
├── Share directly
├── Copy results
├── Download as PDF
└── Download as PNG
```

Both languages support a printable A4 report and an anonymous 4:5 sharing card. The browser generates both files locally. Physical device checks are recorded in the handoff.

### 12. [x] Forum question submission

**1–2 days**

The [question form](ForumQuestions.md) submits to the API with a title up to 150 characters and optional details up to 3,000 characters.

### 12.5. [x] Edit and delete forum questions

[Question management](Step12.5.md) is shared between the university forum and Dashboard → Posts. A content revision prevents silent overwrites.

### 13. Forum comments and replies

**[x] Implemented and verified locally.** The [implementation handoff](ForumReplies.md) covers authenticated questions and nested replies, profile visibility, dashboard links, closed discussions, isolated test results and the remaining staging and accessibility checks.

### 14. [x] Upvotes and downvotes

**2–3 days including integration · Builds on Tasks 12 and 13**

[Forum voting](ForumVoting.md) is implemented and verified locally. Members can set, switch and remove a vote on other members’ questions and nested replies. The shared controls show the net score and the current member’s selection. Existing database keys prevent duplicates. Guests return to the same contribution after login and choose whether to vote.

## Phase 4 — Administration and content management

**🔵 P3 · 9–16 working days**

Give staff a dedicated interface with its own navigation and layout. Discuss permissions with the backend developer early, even though implementation comes later.

### 15. Administrative architecture

**1–2 days**

Define the shared foundation for the admin and moderator panels. Cover routes, layouts, role-based navigation, permissions, activity history and separation from regular accounts. Reuse tables, filters, search, confirmation dialogs and loading, empty and error states.

The following permissions are a proposal for discussion with the backend developer. Confirm the exact limits on moderator actions before implementation.

| Capability | Moderator | Admin | Super Admin |
| --- | :---: | :---: | :---: |
| Moderate questions and replies | Yes | Yes | Yes |
| Review reported content | Yes | Yes | Yes |
| Edit authorized catalog content | Limited | Yes | Yes |
| Manage universities and programs | No | Yes | Yes |
| Manage user accounts | Limited | Yes | Yes |
| Review survey results | No | Yes | Yes |
| Manage platform settings | No | Yes | Yes |
| Assign administrative privileges | No | No | Yes |

### 16. Admin panel

**4–7 days · Builds on Task 15 and established content structures**

Create a dedicated dashboard for managing the platform. Use the following navigation as a starting point for the individual module planning sessions.

```text
Administration
├── Overview
├── Universities
│   ├── Faculties
│   └── Programs
├── Users
├── Forums
├── Reports
├── Quiz management
├── Survey results
├── Media library
├── Activity history
└── Platform settings
```

Centralize management of catalog content, users, discussions, media and other authorized functionality. Define each module's detailed controls separately.

### 17. Moderator panel

**1–2 days · Builds on Task 15 and the forum features**

Reuse the administrative foundation for a focused moderator workspace. Include reported questions and comments, content review, removal of inappropriate content, authorized user moderation, limited editing and moderation history.

Display only permitted actions. The backend must enforce permissions for every privileged operation.

### 18. Inline content editing

**3–5 days · Builds on staff permissions, catalog management and finalized public layouts**

Show a pen icon beside editable content for authorized administrators and moderators. Selecting the icon opens the relevant input in place.

```text
University description                         ✎

The International University of Sarajevo...
```

In editing mode, show the current value with save and cancel actions.

```text
University description

┌──────────────────────────────────────────────┐
│ The International University of Sarajevo...  │
└──────────────────────────────────────────────┘

                         [Cancel] [Save changes]
```

Support university descriptions and basic facts, campus photos, faculty names and descriptions, program information, tuition, duration, admission requirements, advantages and disadvantages.

Share editing logic with the admin panel. Include bilingual content editing, validation, permission checks, image previews and save feedback.

## Dependencies and development workflow

### Critical dependencies

```text
Faculty navigation ──┐
                     ├── Program redesign → Compare page
Bookmark redesign ───┘

Privacy Policy → Terms of Use
University layout → Google Maps
Forum questions → Comments → Voting

Administrative architecture
├── Admin panel → Inline editing on public pages
└── Moderator panel ← Forum features
```

### Coordinate early with the backend developer

Agree on program details and comparison data, staff permissions, catalog editing, image uploads, translation management and administrative activity history. Early agreement reduces the risk of rebuilding frontend features during integration.

### Definition of done for each task

- [ ] Plan and implement the task separately.
- [ ] Support Bosnian and English, with stable identifiers in both languages.
- [ ] Check light and dark themes and responsive layouts from 360px.
- [ ] Verify keyboard navigation, accessible labels and touch targets.
- [ ] Check server rendering, hydration and relevant regression scenarios.
- [ ] Run Biome, TypeScript and the production build for frontend code changes.
- [ ] Update relevant documentation and the current branch tracker.

Use the [frontend guide](../AGENTS.md) for project conventions and checks, and the [MVP blueprint](blueprint.md) for product behavior. Collect and prioritize additional UI tweaks individually as they are identified.
