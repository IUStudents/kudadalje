# P1 · Tasks 7 and 8 — Privacy Policy and Terms of Use

**Status** — Tasks 7 and 8 completed for the demo on 2026-12-20 · Production review pending · **Estimated effort** — 5–9 working hours across two implementation sessions

| Task | Public page | Bosnian | English | Estimate |
| --- | --- | --- | --- | --- |
| [7](#task-7--privacy-policy) | Privacy Policy | `/privacy` | `/en/privacy` | 3–5 h |
| [8](#task-8--terms-of-use) | Terms of Use | `/terms` | `/en/terms` | 2–4 h |

Read the [frontend guide](../AGENTS.md), [MVP blueprint](blueprint.md) and [priority queue](FrontendPriorityQueue.md) before implementation. Task 7 builds the shared reading layout. Task 8 reuses it.

## Agreed scope

- Give students, parents and other visitors access to both documents through the existing footer, in both languages and themes. Guests and signed-in visitors see the same content.
- Let visitors read, scroll, follow section links and switch between documents before making a cookie choice. Keep Cookie Settings available.
- **Leave Login and Register unchanged.** The developer deferred the registration links mentioned in the original Task 8 queue entry. Preserve the existing checkbox, validation, text and behavior. Do not add agreement tracking.
- Describe the current demo in plain language. The outlines below guide future bilingual copywriting. The [production review checklist](#production-review-checklist) covers matters to confirm before publication.
- Keep the work frontend-only. No new dependencies, backend services, database migrations or additional navigation menus are planned.

## Shared layout and navigation

### Desktop · 1024px and above

Use the existing header, footer, background pattern and 1200px container. Place a sticky contents panel beside a single continuous article. Keep the contents usable on short screens, with internal scrolling only if the list exceeds the available height below the fixed header.

```text
┌──────────────────────────────────────────────────────────────┐
│                         Shared header                        │
└──────────────────────────────────────────────────────────────┘

  Privacy Policy
  Last updated · [revision date]
  Learn how KudaDalje handles your information.

  ┌─────────────────────┐    1. Introduction
  │ On this page        │
  │                     │    Introductory paragraphs …
  │ 1. Introduction     │
  │ 2. Information …    │    2. Information we use
  │ 3. How we use …     │
  │ 4. Data storage     │    Short paragraphs and bullet lists …
  │ 5. Cookies …        │
  │ …                   │    3. How we use information
  └─────────────────────┘
                             …

                             ↑ Back to top

┌──────────────────────────────────────────────────────────────┐
│                         Shared footer                        │
└──────────────────────────────────────────────────────────────┘
```

### Mobile and tablet · 360–1023px

Use a single column. Put the contents links inside a native `details` disclosure with a localized `summary`. Start collapsed. Selecting a link closes the disclosure before scrolling and focusing the section. Keep the entire article readable independently of the disclosure.

```text
┌──────────────────────────────────┐
│          Shared header           │
└──────────────────────────────────┘

  Terms of Use
  Last updated · [revision date]

  Please read these terms before
  using KudaDalje.

  ┌──────────────────────────────┐
  │ On this page              ▾  │
  └──────────────────────────────┘

  1. Introduction

  Opening paragraphs …

  2. Purpose of the platform

  Short paragraphs and lists …

  ↑ Back to top

┌──────────────────────────────────┐
│          Shared footer           │
└──────────────────────────────────┘
```

### Visual specifications

| Element | 360–1023px | 1024px and above |
| --- | --- | --- |
| Page title | 40px | 60px |
| Section heading | 27px | 34px |
| Subheading | 20px | 24px |
| Body text and line height | 16px / 1.65 | 18px / 1.7 |
| Revision date | 14px | 15px |
| Spacing between sections | 32px | 48px |
| Contents padding | 16px | 24px |
| Contents width | Full width | 280px |
| Article width | Full width | Up to 72ch |
| Column gap | Single column | 48px |
| Minimum interactive target | 44 × 44px | 44 × 44px |

Use Crimson Text for headings and Roboto for body text. Reuse the [global theme tokens](../src/styles/global.css), 20px container gutters, asymmetric 8/24px card corners, 1.5px sage outlines and surface colors. Let long headings, links and addresses wrap naturally.

### Reading and accessibility

- Use one `main`, one page-level `h1`, a labeled contents `nav`, an `article` and sequential `h2` and `h3` headings. Keep the article in document order.
- Generate section links and headings from the same ordered content. Use stable IDs such as `storage` in both languages. Support direct visits to `/privacy#storage` and `/en/privacy#storage`, refresh, Back and Forward.
- Leave enough scroll margin for the fixed header. Focus the requested heading when following an anchor. Use the existing route heading focus behavior for ordinary navigation. An unknown fragment should leave the document readable.
- Indicate the current contents link with emphasis, a visible marker and `aria-current="location"`. Keep links functional without the active-section enhancement.
- Make “Back to top” return focus to the page title. Respect reduced motion. Check keyboard focus, 200% zoom and screen-reader navigation.
- Keep the reading position when changing themes. Crossing the desktop breakpoint must preserve the active section.

## Task 7 — Privacy Policy

**Goal** — Explain what information visitors enter, where the demo keeps it, when information may leave the browser and how visitors can manage it.

### Content outline

Use the anchor as the section ID. Keep the same order in both dictionaries. Write for students using short paragraphs, familiar terms and concrete examples.

| # | Bosnian | English | Anchor |
| ---: | --- | --- | --- |
| 1 | Uvod | Introduction | `introduction` |
| 2 | Podaci koje koristimo | Information we use | `information` |
| 3 | Kako koristimo podatke | How we use information | `usage` |
| 4 | Pohrana podataka | Data storage | `storage` |
| 5 | Kolačići i postavke | Cookies and preferences | `cookies` |
| 6 | Kviz i preporuke | Quiz and recommendations | `quiz` |
| 7 | Profili i sačuvani sadržaj | Profiles and bookmarks | `profiles` |
| 8 | Korisnički sadržaj | User-generated content | `content` |
| 9 | Usluge trećih strana | Third-party services | `third-parties` |
| 10 | Upravljanje podacima | Managing your data | `data-management` |
| 11 | Privatnost maloljetnika | Privacy of minors | `minors` |
| 12 | Izmjene politike privatnosti | Changes to this policy | `changes` |
| 13 | Kontakt | Contact | `contact` |

1. **Introduction.** Introduce KudaDalje, its audience, the current demo and the scope of the policy.
2. **Information we use.** Distinguish fictional sample records from visitor-entered names, usernames, email addresses, roles, profile photos, links, quiz answers, preferences, bookmarks, contact messages and survey previews.
3. **How we use information.** Explain how the demo displays profiles, saves choices, calculates recommendations and prepares contact drafts. Distinguish local form validation from account creation.
4. **Data storage.** Translate the storage inventory below into plain language. Explain what survives refresh, logout and a new visit. Describe the memory-only fallback when browser storage fails.
5. **Cookies and preferences.** Explain essential functionality, saved appearance and cookie choices, and how to reopen Cookie Settings. Distinguish optional analytics and marketing preferences from services actually loaded. Visitors can read both documents before choosing.
6. **Quiz and recommendations.** Describe browser-based scoring, practical preferences, sample programs, separate guest and demo progress, and saved results for high school students. Explain device sharing, clipboard copying, manual copy and [local PDF and PNG downloads](QuizResultsExport.md).
7. **Profiles and bookmarks.** Cover demo profile edits, locally processed photos, visibility options and saved universities, faculties and programs. Explain the limitations of demo privacy controls. Encourage visitors to use fictional details.
8. **User-generated content.** Describe sample discussions and profile content. Revisit this section when live forum submissions, comments or voting become available.
9. **Third-party services.** Explain external font requests, links, email drafts and user-initiated sharing. Use the service inventory below to distinguish current behavior from planned integrations.
10. **Managing your data.** Explain editing, visibility changes, removing bookmarks, local JSON export, clearing browser data and managing cookie choices. Explain that deactivation and deletion affect the current tab’s demo.
11. **Privacy of minors.** Address younger visitors directly. Encourage them to avoid entering sensitive information in demo forms. Give them a way to raise concerns. Leave specific age thresholds and parental authorization wording for review.
12. **Changes to this policy.** Describe how to identify a revised policy. Show the same revision date in BS and EN.
13. **Contact.** Display `info@kudadalje.info` and link to the localized Contact page. Explain that the form opens a draft in the visitor’s email application.

### Storage inventory for the author

Verify against the [demo session](../src/lib/demoSession.tsx), [demo accounts](../src/lib/demoAccounts.ts), [quiz state](../src/lib/quiz/state.ts), [theme](../src/lib/theme.ts) and [comparison handoff](Compare.md) before writing public copy. Keep implementation keys in developer documentation.

| Information | Current mechanism | What the visitor should understand |
| --- | --- | --- |
| Theme | `localStorage` · `kudadalje-theme` | Can persist across visits until changed or cleared |
| Cookie preferences | `localStorage` · `kudadalje-cookie-preferences-v1` | Choices can be revisited or cleared |
| Demo profiles, account edits, bookmarks and quiz state | `sessionStorage` · `kudadalje.accounts.v2` | Each demo account has its own state in the tab. Logging out preserves edits |
| Active demo profile | `sessionStorage` · `kudadalje.demo-profile` | Identifies the selected demo account until logout or session loss |
| Guest quiz progress | `sessionStorage` · `kudadalje.quiz.v1` | Guest answers and progress are separate from account progress |
| Program comparison | Page component state | Selections reset after refresh or leaving the page |
| Registration entries | Form state | Current demo validates entries locally |
| Survey responses | Form state | The preview checks the response without collecting submissions |

### External services and planned integrations

| Service | Handling in the draft |
| --- | --- |
| Google Fonts | Describe requests made by the current root document for external fonts |
| Email applications | Explain who initiates the draft and the separate action of sending it |
| Quiz sharing | Visitors can share or copy text and download a local PDF or PNG. Only signed-in student PDFs include the name. Downloaded files stay on the device. |
| External profile and university links | Explain when the visitor navigates to another service |
| Question management | [Step 12.5](Step12.5.md) revised both Privacy translations on 2026-12-21. The existing `data-management` section explains editing and permanent deletion in the tab, future exports and unchanged downloaded copies. Terms remain dated 2026-12-20. |
| Forum questions | [Task 12](ForumQuestions.md) updated Privacy content and Terms community and moderation sections on 2026-12-20 in both languages. Both documents used that revision date for Task 12. Submitted questions stay in the current tab and may survive refresh and logout. Live publishing, reporting, replies and voting remain deferred. |
| Google Maps | Conditional BS and EN disclosures and Google policy links added 2026-12-20 in `third-parties` and `external-services`. Both public document revision dates already match this date. Loading a map and opening directions are separate actions. No approved sites or live embed yet. |
| Analytics and marketing | Verify providers and requests before describing any collection |

### Cookie behavior on legal routes

The [existing cookie component](../src/components/cookies/CookiePreferences.tsx) is shared by the localized routes. Preserve the current scrolling behavior elsewhere. Apply the reading exception only to the two legal pages in both languages.

| Scenario | Expected behavior |
| --- | --- |
| First visit to either legal document | Article, links and scrolling work immediately without a cookie choice |
| Move between legal pages or follow section links | Reading continues without an automatic prompt |
| Open Cookie Settings manually | The existing preferences dialog opens with the current choices |
| Leave for a regular page with no saved choice | The normal first-visit notice appears |
| Visit with saved preferences | Existing choices remain intact |
| Storage is blocked | Legal pages remain readable. Preserve choices made in memory for the current visit |

Use the active route to suppress the automatic notice on legal pages. Keep manually opened settings separate from the automatic notice. Reevaluate on client navigation, refresh and preference changes. Never infer acceptance, refusal or a saved choice from reading a page. Keep the existing storage key, categories and save actions.

### Shared implementation design

Task 7 owns the reusable layout. Keep the article server-rendered and keep browser-only enhancements out of the initial render.

```text
LegalPageLayout
├── Header
├── Main
│   ├── LegalPageHeader
│   │   ├── Title
│   │   ├── Revision date
│   │   └── Introduction
│   ├── LegalTableOfContents
│   ├── LegalArticle
│   │   └── LegalSection[]
│   └── BackToTop
└── Footer
```

Proposed shared content types for the future implementation

```typescript
type LegalSection = {
  id: string;
  heading: string;
  paragraphs: string[];
  items?: string[];
};

type LegalDocument = {
  title: string;
  description: string;
  introduction: string;
  sections: LegalSection[];
};
```

- Add the privacy file route under the optional locale route. Load the active locale and feature dictionary with `getTranslations` in the route loader. Build localized metadata from the loader data.
- Create `privacy.json` in both locale directories. Register it through the English type import and `Namespaces` in the [translation helper](../src/lib/locale.ts). Keep shared labels in `common.json`.
- Store a single explicit revision date per document outside translated prose. Format it deterministically for each locale during SSR and hydration. Update it when the document changes substantively.
- Render structured paragraphs and lists through React. Use controlled links for Contact and other actions. Avoid raw HTML injection and additional Markdown dependencies.
- Reuse the existing footer and its localized destination. Keep the current Cookie Settings button connected to the existing dialog.

| Bosnian | English |
| --- | --- |
| Politika privatnosti | Privacy Policy |
| Uslovi korištenja | Terms of Use |
| Posljednje ažuriranje | Last updated |
| Na ovoj stranici | On this page |
| Povratak na vrh | Back to top |
| Postavke kolačića | Cookie Settings |
| Kontaktirajte nas | Contact us |

### Task 7 acceptance criteria

- [x] Both privacy routes return HTTP 200 with the complete localized article and metadata.
- [x] Footer navigation, direct visits, refresh, all 13 anchors and Back to top work.
- [x] Desktop contents and mobile disclosure support keyboard and touch navigation.
- [x] Reading works before a cookie choice and leaves saved choices unchanged.
- [x] Manual settings, blocked storage and the next regular page behave as specified.
- [x] Storage, external requests, sharing, account controls and current demo limitations match the frontend.
- [x] BS and EN keys, placeholders, section order and IDs match.

### Task 7 implementation sequence

| Phase | Work | Estimate |
| ---: | --- | ---: |
| 1 | Shared layout and typography | 40–65 min |
| 2 | Contents and anchor navigation | 30–50 min |
| 3 | Legal-page cookie handling | 20–35 min |
| 4 | Privacy content and localization | 55–95 min |
| 5 | Testing and documentation | 35–55 min |
| | **Total** | **3–5 h** |

## Task 8 — Terms of Use

**Goal** — Explain how students can use KudaDalje, what they can expect from its educational information, and what responsible participation looks like.

**Dependency** — Reuse the completed Task 7 layout, navigation, typography, theme behavior and cookie exception. The separate Terms document has its own title, introduction, sections, metadata and revision date.

### Content outline

| # | Bosnian | English | Anchor |
| ---: | --- | --- | --- |
| 1 | Uvod | Introduction | `introduction` |
| 2 | Svrha platforme | Purpose of the platform | `purpose` |
| 3 | Korištenje platforme | Using the platform | `platform-use` |
| 4 | Korisnički računi | User accounts | `accounts` |
| 5 | Prihvatljivo ponašanje | Acceptable conduct | `conduct` |
| 6 | Forumi i zajednica | Forums and community | `community` |
| 7 | Korisnički sadržaj | User-generated content | `content` |
| 8 | Moderacija | Moderation | `moderation` |
| 9 | Informacije o studijskim programima | Educational information | `education` |
| 10 | Kviz i preporuke | Quiz and recommendations | `quiz` |
| 11 | Intelektualno vlasništvo | Intellectual property | `intellectual-property` |
| 12 | Vanjske poveznice i usluge | External links and services | `external-services` |
| 13 | Dostupnost platforme | Platform availability | `availability` |
| 14 | Izmjene uslova korištenja | Changes to these terms | `changes` |
| 15 | Kontakt | Contact | `contact` |

1. **Introduction.** Identify the platform, audience and current demonstration environment. Explain what these terms cover.
2. **Purpose of the platform.** Describe exploring Sarajevo universities, discovering faculties and programs, comparing study options and using the interest quiz to support independent decisions.
3. **Using the platform.** Explain that visitors can browse, compare and take the quiz without creating an account. Identify functionality available through demo profiles.
4. **User accounts.** Cover sample account access, profile edits, visibility preferences, responsible handling of personal details and appropriate role selection. Describe the limits of local account management and current authentication previews.
5. **Acceptable conduct.** Ask visitors to treat others respectfully, protect private information and avoid harassment, threats, discrimination, impersonation, spam, misleading claims and disruption of the service.
6. **Forums and community.** Explain the educational purpose of discussions. Distinguish personal experience from official university information. Identify sample threads and reserve live participation rules for the forum release.
7. **User-generated content.** Address permission to share material, confidentiality, accuracy and relevance. Distinguish personal opinions from verified information. Reserve formal licensing and removal provisions for review.
8. **Moderation.** Describe the purpose of moderation and give examples of inappropriate content. Keep reporting procedures, account restrictions and response commitments in the review checklist until those workflows exist.
9. **Educational information.** Explain that catalog details can be incomplete or change. Ask students to verify tuition, entry requirements, deadlines and accreditation with the university before enrolling. Explain that missing values mean information is unavailable and that a highlighted difference does not rank programs.
10. **Quiz and recommendations.** Explain how answers and sample program data shape results. Describe match percentages as guidance. Results cannot guarantee admission, academic performance or employment. Encourage students to consider their circumstances and seek advice.
11. **Intellectual property.** Distinguish original site design and content, university names and branding, educational materials, third-party resources, quiz sources and user contributions. Avoid unsupported ownership claims.
12. **External links and services.** Explain when visitors move to university sites, profile links, email applications or other external services. Cover Google Maps loading and directions as separate actions when available.
13. **Platform availability.** Explain that features may change, information may be updated, access may be interrupted and demo data may reset. Describe the dependence on browser storage.
14. **Changes to these terms.** Explain how visitors can identify a revision. Use one Terms revision date across languages, independent of the Privacy Policy date.
15. **Contact.** Give the existing address `info@kudadalje.info` and a localized Contact link for questions about platform use.

### Routing, localization and footer

- Create the Terms file route under the same optional locale route as Privacy.
- Add `terms.json` in both locale directories. Register the namespace in the translation helper using the English type import. Validate both dictionaries independently.
- Load the Terms dictionary through the SSR route loader. Reuse the shared document type, contents navigation, common labels and date formatting.
- Preserve the [footer](../src/components/footer/Footer.tsx) layout, order and action types. The English footer may retain its existing short label “Terms” while the page title reads “Terms of Use”.

| Footer action | Bosnian | English |
| --- | --- | --- |
| Privacy Policy | `/privacy` | `/en/privacy` |
| Cookie Settings | Open the existing dialog | Open the existing dialog |
| Terms of Use | `/terms` | `/en/terms` |

**Deferred work.** Leave Login and Register untouched, including the existing agreement checkbox, translations, validation and form layout. Do not add signup links, new legal dialogs, agreement tracking or consent recording. Record the deferred registration integration when updating the queue during implementation.

### Task 8 acceptance criteria

- [x] Both Terms routes return HTTP 200 with the complete localized article and metadata.
- [x] Footer navigation works in both languages, including travel between the legal pages.
- [x] All 15 section links work on direct visits, refresh and client navigation.
- [x] Layout, contents navigation and reading before cookie selection match Task 7.
- [x] The copy accurately describes demo accounts, educational information, quiz limitations and external services.
- [x] Forum examples and future participation or moderation workflows are clearly distinguished.
- [x] Login and Register remain unchanged.

### Task 8 implementation sequence

| Phase | Work | Estimate |
| ---: | --- | ---: |
| 1 | Route and shared layout integration | 20–40 min |
| 2 | Terms content and localization | 60–120 min |
| 3 | Footer and accessibility verification | 20–40 min |
| 4 | Regression tests and documentation | 20–40 min |
| | **Total** | **2–4 h** |

## Shared verification

### Responsive and accessibility checks

Test each document in both languages and both themes at every width. The complete matrix covers **40 combinations** across both pages.

| Width | Layout | Languages | Themes |
| ---: | --- | --- | --- |
| 360px | Small mobile | BS and EN | Light and dark |
| 390px | Mobile | BS and EN | Light and dark |
| 768px | Tablet | BS and EN | Light and dark |
| 1024px | Desktop breakpoint | BS and EN | Light and dark |
| 1440px | Desktop | BS and EN | Light and dark |

- Check long headings, line length, wrapping, fixed-header offsets and horizontal overflow. Test short viewports and 200% browser zoom.
- Navigate through both documents with the keyboard, touch and a screen reader. Verify landmark labels, logical reading order, current-section indication and restored focus.
- Exercise reduced motion, theme switching and resizing mid-article. Confirm links remain usable and no content is hidden.
- Start with no cookie choice. Read and scroll to the end, follow an anchor, switch legal pages and return. Confirm no preference was written. Then visit a regular route and verify the notice appears.
- Repeat with saved choices and blocked storage. Open Cookie Settings explicitly and verify the existing settings workflow.

### Automated regression coverage

- Test concurrent Bosnian and English SSR requests for status, language, titles, descriptions and full section content.
- Compare keys, placeholders, ordered section IDs and nonempty headings and body content across dictionaries. Reject duplicate IDs, missing sections and broken contents targets.
- Verify the localized footer destinations and the existing Cookie Settings button.
- Check direct fragments, refresh, Back and Forward, hydration, automatic notice suppression, explicit preference changes and navigation back to regular pages.
- Run existing account, program and comparison regressions. Keep Login and Register outside the implementation changes.

Run from `frontend/` after changes to either document.

```sh
npx @biomejs/biome ci .
npm run check
node --test tests/*.test.mjs
npm run build
node --test tests/*.ssr.mjs
git diff --check
```

### Verification record · 2026-12-20

Both documents passed the checks above and the 40 Chrome combinations. The browser suite exercises keyboard and touch navigation, history, hydration, accessibility landmarks, a viewport equivalent to 200% zoom, signed-in access and cookie choices. It blocks external font requests. Separate Chrome runs verified all four routes at native 200% zoom and at normal zoom with Crimson Text and Roboto loaded. Keyboard navigation passed without horizontal overflow. Manual screen-reader navigation remains to be verified.

For a repeat run, start the production build with `npm run start` in `frontend/`. In another terminal there, run `node --test tests/legal.browser.mjs` with Chrome installed and Playwright available through Node resolution or `NODE_PATH`. The suite defaults to `http://127.0.0.1:3000` and accepts `BASE_URL` for a different local preview.

## Follow-up checks

- [ ] Check both documents in BS and EN with a live screen reader. Verify the contents landmark, disclosures, section announcements and focus after Back to top.
- [ ] Complete the [production review](#production-review-checklist) before publication. Registration links and acknowledgment tracking remain deferred.

## Production review checklist

Confirm the following before adopting the demo drafts as final production documents. Record any unconfirmed practices for follow-up and avoid promises the deployed service cannot support.

- [ ] Platform operator identity and official contact information.
- [ ] Applicable jurisdictions and legal requirements.
- [ ] Actual backend data collection, processing and sharing.
- [ ] Authentication, session management, hosting and server logging.
- [ ] Retention periods, deletion procedures and data request handling.
- [ ] Treatment of information relating to minors.
- [ ] Cookies, analytics and marketing services in the deployed environment.
- [ ] External fonts and other third-party providers.
- [ ] Verify [Google Maps](GoogleMapsIntegration.md) requests, cookies, storage, referrers, attribution, policy incorporation and any consent or withdrawal controls on staging before activation. Analytics and marketing preferences do not enable Maps.
- [ ] Live forum submissions, reporting, moderation and account restrictions.
- [ ] Intellectual property, attribution and content licensing.
- [ ] Registration acknowledgment and agreement workflow when separately authorized.
- [ ] Consistency and accuracy of the Bosnian and English versions.
- [ ] Final legal review, publication dates and document revision dates.

## Implementation record

Tasks 7 and 8 are complete for the demo. The [branch tracker](kudadalje-agent-docs/progress/fix/P1-task7/8.md) records the implementation and verification. Both pages share the reading layout and cookie behavior. Login and Register remain unchanged.
