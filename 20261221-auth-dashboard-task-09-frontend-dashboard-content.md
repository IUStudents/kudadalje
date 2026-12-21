# Task 09 — Frontend Dashboard Content Tabs

Status: Not started. This file is a plan only until the user explicitly instructs an agent to execute Task 09.

Depends on: Tasks 01 and 03; execute after Task 08 in the required sequence.
Blocks: Task 10.
Checkpoint: Stop after this task and report before starting Task 10.

## Objective

Replace the real dashboard's "not connected yet" Posts, Replies, and Bookmarks tabs with real owner-only API data. Keep quiz results sourced from `GET /api/users/me`, preserve demo dashboard isolation, and implement loading, empty, error/retry, status, linking, pagination/load-more, localization, and private 30-second browser-memory caching.

## API contracts consumed

- `GET /api/users/me/posts?page=1&pageSize=20`
- `GET /api/users/me/replies?page=1&pageSize=20`
- `GET /api/users/me/bookmarks?page=1&pageSize=20&locale=bs|en`
- Each returns `{ items, page, pageSize, total }` as defined in Task 03.
- Quiz results continue to come from `data.savedQuiz.quizResults` in `GET /api/users/me`.
- Do not call a separate quiz-results endpoint.

## Dashboard behavior

Tabs remain:

1. Posts
2. Replies
3. Bookmarks
4. Quiz results

For Posts, Replies, and Bookmarks:

- Fetch lazily when the tab is first selected, rather than fetching every tab on dashboard entry.
- Show a localized loading state.
- Show a localized empty state with an appropriate existing action/link where available.
- Show a localized error state with retry for service/network failures.
- Redirect to locale-preserving login on `401` auth failure and clear private caches.
- Render items newest first as returned by the API.
- Show a load-more control when loaded items are fewer than `total`.
- Load-more appends the next page without duplicating items.
- Disable load-more while its request is pending and preserve already loaded items if load-more fails.
- Cache tab data in browser memory for 30 seconds, keyed by user ID, tab, and locale.
- Clear profile and tab caches on login, logout, and auth failure.
- Never use local storage, session storage, shared cache, or demo data for real tab content.

Posts:

- Render title, body excerpt/full body according to existing profile UI patterns, created date, reply count, score if already part of the design, and status label.
- Status labels distinguish `visible` and `pending` in Bosnian and English.
- Link to the localized university page using `universitySlug`; use an existing forum anchor only if the current university page already supports one.

Replies:

- Render reply body, created date, score if already part of the design, status label, and parent question title.
- Link to the localized university page using `question.universitySlug`; use an existing forum/question anchor only if already supported.

Bookmarks:

- Render localized name, type label, and saved date.
- University bookmark links to localized `/universities/{universitySlug}`.
- Faculty bookmark links to the localized university page, with the existing faculty anchor if one exists; otherwise link to the university page without inventing an anchor.
- Program bookmark links to localized `/programs/{universitySlug}/{facultySlug}/{programSlug}`.
- Refetch or use a locale-specific cache entry when locale changes so names match the UI language.

Quiz results:

- Keep current rendering and empty state.
- Do not add a separate fetch.

Demo dashboard:

- Keep the existing demo profile/activity behavior when the demo flag is enabled and no real session exists.
- Real API failure must never fall back to demo posts, replies, bookmarks, or quiz results.
- Real login continues to clear demo viewer state.

## Read before editing

- Repository `AGENTS.md`, frontend `AGENTS.md`, frontend blueprint/localization guide, and current frontend tracker.
- Task 03 endpoint contracts.
- `frontend/src/lib/api.ts`
- `frontend/src/components/profile/DashboardPage.tsx`
- `frontend/src/components/profile/ProfileActivity.tsx`
- `frontend/src/components/profile/ProfileDiscussions.tsx`
- `frontend/src/components/profile/ProfileBookmarks.tsx`
- `frontend/src/components/profile/ProfileQuizResults.tsx`
- `frontend/src/components/profile/EmptyState.tsx`
- `frontend/src/components/ui/AccountSections.tsx`
- Navigation/localization helpers.
- `frontend/content/locale/bs/profile.json`
- `frontend/content/locale/en/profile.json`
- `frontend/tests/authDashboard.test.mjs`

## Allowed change area

- Frontend API client dashboard-content types/functions/cache.
- Real dashboard page and small dashboard-content components if needed.
- `AccountSections` only to expose an optional active-tab change callback without breaking profile/settings usage.
- Profile translations.
- Focused frontend tests.
- Frontend tracker/documentation.

Do not change backend endpoints, demo account data, settings UI, or public profile behavior except for a backward-compatible `AccountSections` callback.

## Subtasks

### 9.1 Record the baseline

- [ ] Inspect `git status`, preserve unrelated changes, and append a Task 09 start entry to the frontend tracker.
- [ ] Confirm Tasks 01 and 03 contracts are implemented.
- [ ] Identify existing empty-state actions and university/faculty/program link conventions.
- [ ] Confirm how `AccountSections` manages active tab state and whether a callback is required for lazy fetching.

### 9.2 Add API client types and functions

- [ ] Add dashboard post, reply, bookmark, and paginated response types matching Task 03 exactly.
- [ ] Add `getMyPosts(page, pageSize)`, `getMyReplies(page, pageSize)`, and `getMyBookmarks(page, pageSize, locale)` or equivalent typed functions.
- [ ] Encode query parameters safely.
- [ ] Send credentials included and `cache: "no-store"`.
- [ ] Preserve `401` as unauthenticated and other failures as API/network errors.
- [ ] Do not accept or send a client-selected user ID.

### 9.3 Implement private tab cache

- [ ] Cache each tab's loaded pages/items/total/page state in browser memory only.
- [ ] Key cache entries by authenticated user ID, tab, and locale.
- [ ] Reuse entries younger than 30 seconds.
- [ ] Refetch expired entries on tab selection/retry.
- [ ] Extend the existing dashboard-cache clearing function so login, logout, and auth failure clear profile and all tab entries.
- [ ] Ensure one user's cached tab data can never render for another user.
- [ ] Ensure locale change does not reuse bookmark names from the other locale.
- [ ] Do not persist cache to browser storage.

### 9.4 Add lazy tab loading

- [ ] Track the active dashboard tab in the real dashboard.
- [ ] If needed, add an optional `onChange` callback to `AccountSections` while preserving existing profile/settings behavior.
- [ ] Fetch Posts, Replies, or Bookmarks only when first selected or when its cache entry is expired.
- [ ] Keep independent loading/error/items/total/page state per tab.
- [ ] Prevent duplicate in-flight requests for the same tab/page.
- [ ] Ignore stale responses after logout, user change, locale change, or component unmount.

### 9.5 Render posts

- [ ] Replace the unavailable placeholder for Posts with real item rendering.
- [ ] Render title, body, date, reply count, and visible/pending status label.
- [ ] Link each post to the correct localized university page/anchor.
- [ ] Add loading, empty, error/retry, and load-more states.
- [ ] Preserve user-authored title/body text without translation.

### 9.6 Render replies

- [ ] Replace the unavailable placeholder for Replies with real item rendering.
- [ ] Render reply body, date, parent question title, and visible/pending status label.
- [ ] Link each reply to the correct localized university page/anchor.
- [ ] Add loading, empty, error/retry, and load-more states.
- [ ] Preserve user-authored reply/question text without translation.

### 9.7 Render bookmarks

- [ ] Replace the unavailable placeholder for Bookmarks with real unified bookmark rendering.
- [ ] Render localized name, type label, and saved date.
- [ ] Link university, faculty, and program bookmarks using the locked route rules above.
- [ ] Add loading, empty, error/retry, and load-more states.
- [ ] Ensure bookmark names refetch/cache correctly by locale.

### 9.8 Handle auth and service failures

- [ ] On tab `401`, clear private caches and redirect to locale-preserving login.
- [ ] On service/network failure, keep the dashboard shell/profile visible and show tab-level error/retry.
- [ ] On load-more failure, preserve loaded items and allow retry.
- [ ] Never substitute demo content after a real API failure.
- [ ] Remove the now-unused unavailable-section copy only if no other component uses it; otherwise leave it documented as unused/deferred.

### 9.9 Add bilingual copy

- [ ] Add matching Bosnian and English strings for loading, empty, error, retry, load-more, status labels, bookmark type labels, and saved/posted/replied labels as needed.
- [ ] Reuse existing profile translations where they already fit.
- [ ] Verify translation-key parity.

### 9.10 Add focused frontend tests

- [ ] API functions call exact paths/query strings for posts, replies, and bookmarks.
- [ ] Tabs fetch lazily on first selection.
- [ ] Loading, empty, error/retry, and item states render for each real tab.
- [ ] Visible and pending status labels render in both locales.
- [ ] Load-more appends without duplicates and stops at `total`.
- [ ] Load-more failure preserves loaded items.
- [ ] Cache reuses data within 30 seconds and refetches after expiry.
- [ ] Cache is keyed by user and locale and clears on login/logout/auth failure.
- [ ] Tab `401` redirects to locale-preserving login.
- [ ] Bookmark links are correct for university, faculty, and program types in both locales.
- [ ] Quiz results still come from profile response with no separate fetch.
- [ ] Demo dashboard remains isolated and real failures do not show demo data.
- [ ] Translation keys match between Bosnian and English.

### 9.11 Verify and document

- [ ] Run focused frontend tests.
- [ ] Run Biome CI, `npm run check`, and `npm run build` from `frontend/`.
- [ ] Run both demo-flag builds.
- [ ] Run `git diff --check`.
- [ ] Record implementation and verification results in the frontend tracker.
- [ ] Stop and report. Do not start Task 10 without user instruction.

## Guards and assumptions

- Real dashboard content comes only from owner-only APIs.
- Quiz results remain in `/api/users/me`.
- Only visible/pending own posts/replies are returned by the backend and labeled in the UI.
- Private cache is memory-only, 30 seconds, user/tab/locale keyed.
- Demo content never substitutes for real API failure.
- User-authored content is not translated.
- All interface copy is Bosnian and English.
- Preserve unrelated worktree changes.
- Do not commit or push.

## Acceptance criteria

- Posts, Replies, and Bookmarks tabs render real API data with complete states.
- Pagination/load-more, linking, status labels, localization, and cache behavior match this file.
- Auth failure redirects safely; service failure stays tab-local.
- Demo isolation and quiz-result behavior remain correct.
- Focused tests and required frontend checks pass or unrun checks are explicitly reported.
