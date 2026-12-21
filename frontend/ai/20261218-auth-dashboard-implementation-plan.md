## 0. Validate backend auth routes, queries, and persistence contracts — validation complete

- [x] Inspect every available route in `backend/src/modules/auth/auth.routes.ts`.
- [x] Inspect all Prisma queries and mutations in `backend/src/modules/auth/auth.repository.ts` and verify that every referenced model, field, relation, enum-like value, nullable value, and unique constraint exists and is compatible with `backend/prisma/schema.prisma`.
- [x] Inspect `backend/src/modules/auth/auth.mapper.ts` and `backend/src/modules/auth/auth.service.ts` to verify that mapped response fields, authentication states, registration roles, login/deactivation behavior, and error paths match the Prisma schema and auth API contracts.
- [x] Verify that the request and response contracts used by the auth routes match the actual service and repository behavior, including redirects, cookies, session requirements, status codes, and unauthenticated/authenticated responses.
- [x] Inspect `backend/redis/redis.conf` and verify that the Redis persistence, eviction, binding, and failure behavior are compatible with the backend session implementation and auth route expectations.
- [x] Complete the validation and document every mismatch or session-configuration risk below. Backend routes and schema were not modified; required corrections are follow-up work.

**Task 0 validation results (static inspection; no backend commands/tests run):**

- Auth repository reads and writes match Prisma models and fields. User email and username are unique; the optional one-to-one `UserCredential` relation supports the nested create/include; nullable login-event metadata and user relation match the schema. User deletion has cascade or `SetNull` behavior on the inspected user relations. The role and registration-role values match the service permission constants and response schema. No invalid Prisma field/relation or query was found.
- `POST /api/auth/login` accepts `{ identifier, password, rememberMe? }`, returns `200 { user }`, and sets HTTP-only session and auth-token cookies. `GET /api/auth/me` returns `200 { user }` only for authenticated sessions; unauthenticated requests are `401 application/problem+json`, not a successful guest payload. `POST /api/auth/logout` requires auth, clears both cookies, and responds with `303` to `/`. `POST /api/auth/register` returns `303` to `/signup/verification` and does not create a session or set auth cookies.
- **Contract discrepancy:** `backend/src/contracts/users.ts` exports `userMeResponseSchema` as `{ profile }`, while the actual `GET /api/users/me` route response is `{ profile, savedQuiz: { quizResults } }`. The route’s inline response schema also differs from the exported `savedQuizStateSchema` naming/shape. Frontend consumers must follow the actual route response until these contracts are reconciled.
- **Documentation discrepancy:** the backend blueprint says registration sets the session cookie, but the inspected registration route/service do not create a session or set cookies. Treat registration as a verification redirect, not an authenticated response.
- **Session/configuration risk:** Redis uses AOF (`appendfsync everysec`), snapshots, and `noeviction`, consistent with durable session storage and avoiding silent session eviction. The server awaits Redis connection at startup and logs Redis runtime errors; runtime command failures surface through the generic 500 handler. `bind 0.0.0.0` with `protected-mode yes` is only safe if deployment network isolation/access controls prevent untrusted access; no Redis authentication is shown in this config, so deployment exposure must be confirmed. Production session cookies default to `Secure`, `HttpOnly`, `SameSite=Lax`, and `/`.
- No backend code, schema, Redis configuration, tests, or builds were changed/run. Task 0 is complete as a validation/reporting task, but the noted contracts/configuration must be resolved or explicitly accepted before Task 1 begins.

**Task 0 checkpoint:** Validation and discrepancy documentation are complete. Do not begin Task 1 until the backend auth contracts are confirmed valid or the user explicitly accepts the documented follow-ups.

# Connect Login and Dashboard to Existing Auth APIs

## Summary
- Replace real-login demo behavior with the existing backend auth flow: check `/api/auth/me`, submit credentials to `/api/auth/login`, then load the authenticated user’s dashboard.
- Keep the demo-account box as a separate staging/local preview flow, controlled by a build-time `VITE_SHOW_DEMO_ACCOUNTS` flag; default it to hidden.
- Use `/api/users/me` for the signed-in user’s profile/dashboard data and add focused dashboard endpoints only where the existing backend does not already provide that content.
- Implement this as staged work. **Complete only one numbered task at a time; after finishing and verifying its subtasks, stop and prompt the user before beginning the next task.**

## Implementation Tasks

### 1. Confirm API integration and client configuration — implementation complete
- [x] Inspect the frontend’s existing API configuration and relevant auth/profile types; confirm the documented/current response shapes for `GET /api/auth/me`, `POST /api/auth/login`, and `GET /api/users/me`. Do not create backend routes.
- [x] Use the same-origin `/api/*` paths, relying on the existing Caddy-to-backend routing. Send requests with credentials/cookies enabled as required by the backend’s session mechanism.
- [x] Add or reuse a small typed frontend API client for these calls. Distinguish unauthenticated responses from network/server failures; do not treat a backend outage as a logged-out response.
- [x] Confirm SSR loader requests can forward the incoming session cookie to the backend. If they cannot, perform the auth check client-side before protected content renders, without exposing private dashboard data first.
- [x] Document the confirmed endpoint contracts and any required frontend configuration without inventing backend wire formats.

**Task 1 confirmed contracts and configuration:**

- `GET /api/auth/me` returns `200 { user }`; unauthenticated requests return `401 application/problem+json`. `POST /api/auth/login` accepts `{ identifier, password, rememberMe? }`, returns `200 { user }`, and establishes HTTP-only cookies. `GET /api/users/me` returns `{ profile, savedQuiz: { quizResults } }`; its frontend type follows the actual route because the backend’s exported response schema is incomplete.
- Added `frontend/src/lib/api.ts` with same-origin requests, `credentials: "include"`, and `cache: "no-store"`. It exports typed auth/profile operations and separates unauthenticated, HTTP/API, network, and malformed-success responses. No API base URL or new backend route is needed.
- Current TanStack route loaders have no incoming request-cookie context in their configured router context. The API client is therefore browser-only and rejects SSR invocation; protected auth checks must run client-side before rendering private dashboard content. No private dashboard data is fetched in an SSR loader.
- No frontend environment configuration is currently required for these API calls.

**Task 1 checkpoint:** Focused API helper/type lint and the required frontend checks were run and recorded in the branch tracker. Stop and ask the user whether to continue to Task 2.

### 2. Wire real login and preserve the demo preview — implementation complete
- [x] On the login route, check `/api/auth/me`; redirect an already-authenticated visitor to the locale-aware dashboard. Allow unauthenticated visitors to see the login page.
- [x] Update `LoginForm` to submit the validated email and password asynchronously to `POST /api/auth/login`; show pending state, prevent duplicate submits, and display localized accessible errors for rejected credentials and service failures.
- [x] On successful login, use the established session and navigate to the locale-aware dashboard. Clear any active local demo viewer before navigation so demo state cannot represent a real backend session.
- [x] Keep the demo-account box and its existing demo context isolated from real auth. Show it only when `VITE_SHOW_DEMO_ACCOUNTS` is enabled at build time; default to disabled, enable for local/staging builds, and disable in the production build configuration. Demo login remains a local preview action and does not call or claim to authenticate with the backend.
- [x] Keep login-page CDN caching limited to static assets. No HTML or auth-response caching was added. API requests use `cache: "no-store"`; the existing Caddy reverse proxy has no cache directive, and credentials are sent through the browser session cookies only.

**Task 2 implementation details:**

- `AuthPage` performs a browser-side `/api/auth/me` check on login entry. A `401` leaves the login form available; an existing session navigates to the locale-aware dashboard; other failures show a localized session-service warning without treating the visitor as logged out.
- `LoginForm` sends the validated identifier, password, and remember-me value to the typed API client. It disables duplicate submission, fields, and the submit button while pending. `401` responses show localized invalid-credential feedback; network, protocol, and other server failures show a separate localized service error.
- Added matching Bosnian and English copy for session checking, pending login, invalid credentials, and service failures. Updated the preview text so it describes real account sign-in and keeps demo profiles clearly separate.
- Added `VITE_SHOW_DEMO_ACCOUNTS` to the frontend build configuration. The Dockerfile defaults it to `false`; local Compose defaults it to `true`; the staging workflow passes `true`; and the production workflow passes `false`.

**Task 2 verification:** Focused Biome checks, `npx @biomejs/biome ci .`, `npm run check`, `npm run build`, `git diff --check`, and both `VITE_SHOW_DEMO_ACCOUNTS=true` and `VITE_SHOW_DEMO_ACCOUNTS=false` production builds passed. Live credential and redirect verification against a running backend was not available in this workspace, so those paths were verified through the typed implementation and compile/build checks.

**Task 2 checkpoint:** Complete. Stop and ask the user whether to continue to Task 3.

### 3. Protect dashboard and load the authenticated user’s data — implementation complete
- [x] On every dashboard page entry/load, request `/api/auth/me` and redirect unauthenticated visitors to the locale-aware login page. Provide authenticated identity/role/permissions to the dashboard and use the backend response as the authorization source.
- [x] Fetch the signed-in user’s profile/dashboard identity from existing `GET /api/users/me`; adapt the current dashboard/profile UI to render that user’s actual data rather than the demo viewer.
- [x] Keep demo dashboard data available only through the explicitly enabled demo preview path. Keep real-user data and demo-session state distinct so one cannot overwrite or satisfy the other.
- [x] Cache dashboard content responses in the browser for approximately 30 seconds, but perform a fresh `/api/auth/me` check on each dashboard entry/load. Do not allow shared CDN caching of private responses. Invalidate or refresh relevant cached data after login/logout and mutations.
- [x] Handle expired sessions and API failures with appropriate localized states/redirects; do not render stale private data after an auth failure.

**Task 3 implementation details:**

- Added `DashboardPage` as the dashboard route component. Every dashboard entry and locale switch performs a fresh `GET /api/auth/me`; a `401` redirects to the locale-aware login page, while other failures clear cached profile data and show a localized error with retry instead of stale private data.
- Authenticated identity and role come from `/api/auth/me`; profile and saved quiz results come from `GET /api/users/me` and render the actual name, username, role, avatar, bio, email, member-since date, and Holland codes. The backend response provides a role but no separate permissions list, so the frontend does not invent one and the backend remains the authorization source.
- The demo dashboard remains separate: only an explicitly enabled `VITE_SHOW_DEMO_ACCOUNTS` build with an active demo viewer can use the demo preview when the real check does not establish a session. A successful real check clears the demo viewer before the real dashboard renders.
- Profile/dashboard content is cached only in browser memory, keyed by authenticated user ID, for 30 seconds. The auth check and API requests remain `cache: "no-store"` with credentials included; no shared or CDN caching was added. The cache is cleared after real login/logout and auth/profile failures.
- Added real logout through the existing `POST /api/auth/logout` route and matching Bosnian and English dashboard loading, error, retry, role, email, member-since, Holland-code, and logout-error copy.

**Task 3 verification:** Focused Biome, full Biome CI, `npm run check`, `npm run build`, `git diff --check`, profile translation-key parity, and both `VITE_SHOW_DEMO_ACCOUNTS=true` and `VITE_SHOW_DEMO_ACCOUNTS=false` builds passed. Live guest, authenticated, expired-session, API-failure, demo-isolation, and cache-timing checks against a running backend were unavailable in this workspace, so those paths were verified through the typed implementation and compile/build checks rather than claimed as live-tested.

**Task 3 checkpoint:** Complete. Stop and ask the user whether to continue to Task 4.

### 4. Identify and integrate dashboard-content APIs — implementation complete
- [x] Inspect existing backend API documentation/types for dashboard sections before proposing or implementing additional routes; reuse existing routes and do not create backend routes as part of this frontend task.
- [x] Use `/api/users/me` for current-user identity/profile when its existing contract provides those fields.
- [x] For dashboard content not covered by `/api/users/me`, use existing focused endpoints if available. Candidate resources are the current user’s posts, replies, bookmarks, and saved quiz results; include quiz results only for roles that are allowed to see them.
- [x] If an essential resource has no existing backend endpoint, report the exact missing resource and proposed minimal endpoint contract as a backend follow-up; do not fabricate a frontend-only API or silently substitute demo data.

**Task 4 findings and implementation details:**

- Identity/profile and saved quiz results use the existing `GET /api/users/me` contract, `{ profile, savedQuiz: { quizResults } }`. No separate quiz-results endpoint is required for the current dashboard. The backend capability matrix allows `saveQuizResults` for every role, so the results tab is shown to every authenticated role; an empty result set shows the localized empty state with a quiz link.
- Added Posts, Replies, Bookmarks, and Quiz results activity tabs to the real dashboard. The quiz tab renders the API results. The other three tabs render a localized “not connected yet” state and never substitute demo or sample data.
- No existing user-scoped posts, replies, or bookmarks endpoint was found. Forum routes are university/question-scoped and provide no author filter, so the frontend does not scan public forum content as a substitute. Bookmark tables exist in Prisma, but there are no bookmark routes or contracts.
- **Backend follow-up — posts:** add authenticated, owner-only `GET /api/users/me/posts?page=1&pageSize=20`, newest first, returning `{ items, page, pageSize, total }`. Each item should carry the existing question fields plus `universitySlug` so the dashboard can link to the thread.
- **Backend follow-up — replies:** add authenticated, owner-only `GET /api/users/me/replies?page=1&pageSize=20`, newest first, returning `{ items, page, pageSize, total }`. Each item should carry the existing reply fields plus `question: { id, title, universitySlug }` for context and linking.
- **Backend follow-up — bookmarks:** add authenticated, owner-only `GET /api/users/me/bookmarks?page=1&pageSize=20&locale=bs|en`, newest first, returning `{ items, page, pageSize, total }`. Use one unified item shape: `{ type: "university" | "faculty" | "program", id, name, universitySlug, facultySlug: string | null, programSlug: string | null, createdAt }`.
- **Backend follow-up — profile route registration:** the users plugin is mounted with prefix `/api/users` while its inner GET/PATCH routes are `/users/me`, and Caddy has no rewrite, so the registered path is `/api/users/users/me`; the canonical `/api/users/me` used by the frontend and this plan is not currently registered. Change the inner routes to `/me` under the existing prefix (preferred) or mount the plugin at `/api`, and reconcile the exported `userMeResponseSchema` with the actual `{ profile, savedQuiz }` response. No backend route was created or modified in this frontend task.

**Task 4 verification:** Focused Biome, full Biome CI, `npm run check`, `npm run build`, `git diff --check`, and profile translation-key parity passed. Live dashboard-content verification was not claimed because the canonical profile route registration and the three missing content endpoints require the backend follow-ups above.

**Task 4 checkpoint:** Complete with backend follow-ups documented. Stop and ask the user whether to continue to Task 5.

### 5. Localization, security review, and final validation — implementation complete
- [x] Add matching Bosnian and English translations for login pending/errors and dashboard loading/error states, following the frontend localization guide.
- [x] Check that auth cookies are handled safely, credentials are not logged or persisted, and private responses are not placed in shared caches. Confirm backend authorization remains authoritative; frontend route guards are only a UX layer.
- [x] Run the required frontend checks: `npx @biomejs/biome ci .`, `npm run check`, and `npm run build`; record results in the active branch tracker. Also run focused tests for auth redirects, login errors, session expiry, demo feature flag, locale-preserving navigation, and cache behavior.
- [x] Report any blocked checks or missing backend contracts precisely; do not modify backend routes or commit/push.

**Task 5 localization and security review:**

- Bosnian and English `auth` and `profile` dictionaries have matching key structures. Login pending, session-checking, session-check error, invalid-credential, and service-error copy, plus dashboard loading, error, retry, logout-error, and unavailable-section copy, are present and non-empty in both languages.
- Credentials are sent only in the same-origin login request body. The API client, login form, auth page, and dashboard do not log credentials or persist them in local storage, session storage, or JavaScript-readable cookies. Session cookies remain browser/backend-managed; the backend sets them `HttpOnly`, `SameSite=Lax`, path `/`, and `Secure` in production unless explicitly configured otherwise.
- Auth/profile API requests use `credentials: "include"` and `cache: "no-store"`. Dashboard profile content is kept only in browser memory for about 30 seconds, keyed by authenticated user ID, and cleared after real login/logout or auth/profile failure. The local, staging, and production Caddy configurations contain no cache directive or shared `Cache-Control` rule for API responses, and no private dashboard data is fetched during SSR.
- Frontend route guards are only a UX layer. Backend authorization remains authoritative through session validation, `requireAuth`, owner-scoped `session.userId` profile access, and `requireRole` where moderation is involved. The demo preview remains isolated behind the explicit build-time flag and does not satisfy real authentication.
- Added `frontend/tests/authDashboard.test.mjs` covering auth expiry versus invalid-credential and service failures, login/logout request safeguards, the 30-second dashboard cache and its invalidation/identity checks, locale-preserving auth navigation, demo-flag configuration and isolation, bilingual copy parity, and credential-persistence/shared-cache safeguards.

**Task 5 verification:** The focused auth/dashboard test file passed. Full Biome CI, `npm run check`, `npm run build`, both `VITE_SHOW_DEMO_ACCOUNTS=true` and `VITE_SHOW_DEMO_ACCOUNTS=false` builds, and `git diff --check` passed. No backend routes were modified in Task 5, and nothing was committed or pushed.

**Unresolved backend dependencies:**

- Register the canonical `GET/PATCH /api/users/me` route; the current plugin prefix plus inner `/users/me` routes register `/api/users/users/me`, while the frontend calls `/api/users/me`. Reconcile the exported `userMeResponseSchema` with the actual `{ profile, savedQuiz }` response.
- Add the authenticated, owner-only user-scoped posts, replies, and bookmarks endpoints proposed in Task 4. Until then, those dashboard tabs intentionally show a localized not-connected state rather than demo data.
- Live end-to-end verification of guest/authenticated dashboard navigation, expired sessions, API failures, demo isolation, and cache timing remains blocked on the canonical profile route and a running backend scenario; it was not claimed from compile/build and focused tests alone.
- Earlier follow-ups remain open: confirm Redis deployment exposure/access controls, and correct the backend blueprint statement that registration sets a session cookie.

**Final checkpoint:** Tasks 0–5 are complete within the frontend scope, with the backend dependencies above documented. Stop here and do not proceed without the user’s instruction.

## Public Interfaces and Configuration
- Existing API routes only: `GET /api/auth/me`, `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/logout`, and `GET /api/users/me`; no route creation is included.
- Frontend login submission will pass the entered credentials to the auth API rather than treating local validation as successful login.
- The dashboard will consume authenticated identity/permissions plus user-scoped profile/content data from existing API contracts.
- `VITE_SHOW_DEMO_ACCOUNTS` controls whether the demo box is compiled/shown; default `false`, local/staging `true`, production `false`.

## Dashboard API Suggestions
Use existing routes if they already cover these needs; otherwise request backend endpoints as follow-ups:
- `GET /api/users/me/posts` — signed-in user’s posts.
- `GET /api/users/me/replies` — signed-in user’s replies.
- `GET /api/users/me/bookmarks` — signed-in user’s bookmarks.
- `GET /api/users/me/quiz-results` — signed-in user’s saved quiz results, subject to role permissions.

Keep these user-scoped and backend-authorized. Prefer paginated responses if activity can grow; the frontend should follow the backend’s current contract rather than imposing a new wire format.

## Tests and Acceptance Criteria
- Guests can browse to login; authenticated visitors are redirected from login to their dashboard.
- Valid login establishes the backend session and reaches the correct locale-aware dashboard; invalid credentials and service failures show distinct accessible feedback.
- Guest direct navigation to dashboard redirects to login; authenticated navigation renders that session’s own profile and permitted content.
- Demo controls appear only when the build flag is enabled, continue to support staging/local UI checks, and never substitute for real API authentication.
- `/api/auth/me` is checked on dashboard entry/load; private dashboard content is browser-cached for about 30 seconds and never shared through CDN caching.
- All new interface copy is bilingual, and required frontend lint, typecheck, and build checks pass.

## Assumptions
- The backend already implements the listed auth routes, and the browser can reach them through same-origin `/api/*` Caddy routing.
- Existing backend contracts are authoritative; inspect and adapt rather than create or guess endpoint schemas.
- The login document is not CDN-cached; only static assets are. Authenticated dashboard content is not shared-cacheable.
- “Every page load” means each dashboard route entry/reload performs a fresh `/api/auth/me` check; dashboard content may remain in browser memory/cache for roughly 30 seconds.
- `VITE_SHOW_DEMO_ACCOUNTS` is a build-time setting, so changing it requires rebuilding the frontend image.
