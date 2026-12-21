# Auth, Registration Verification, and Dashboard Content API Fix Plan

Status: Planning only. Do not implement any part of this plan until the user explicitly instructs an agent to execute a named task.

Created: 2026-12-21
Repository area: repository root (`./`), intentionally outside `frontend/` and `backend/`.
Source plan audited: `frontend/ai/20261218-auth-dashboard-implementation-plan.md`

## Purpose

Make the frontend's existing registration fields and dashboard sections the source of truth, then change the backend and frontend wiring so every route named in the source plan exists, accepts the request the frontend sends, queries the correct database data, and returns the response the frontend renders.

This plan covers:

- Canonical profile loading and updating.
- Login, session checking, and logout.
- Registration with stored terms acceptance.
- Configurable SMTP email verification.
- Owner-only dashboard posts, replies, and bookmarks.
- Saved quiz results through the existing profile response.
- Frontend registration, verification, login-error, and dashboard-tab wiring.
- Backend, frontend, migration, configuration, documentation, and manual verification.

## Audit findings

| Route named or implied by the source plan | Current state | Required outcome |
| --- | --- | --- |
| `GET /api/auth/me` | Exists and returns `{ user }`; unauthenticated requests return `401`. | Keep the contract; enforce current account status and role loading. |
| `POST /api/auth/login` | Exists and accepts `{ identifier, password, rememberMe }`; returns `{ user }` and sets HTTP-only cookies. | Keep the contract; verify password before revealing pending/suspended status and return stable error codes. |
| `POST /api/auth/logout` | Exists, revokes the Redis session, clears both cookies, and returns `303` to `/`. | Keep the contract; allow logout even if the account became pending, suspended, deactivated, or deleted after login. |
| `POST /api/auth/register` | Exists in the backend but the frontend register form submits to a no-op. Backend redirects to a missing verification page; frontend roles and terms do not match the backend contract; no token storage or mail sending exists. | Return JSON, accept the frontend fields after role mapping, store terms acceptance, and implement configurable email verification. |
| `GET /api/users/me` | Frontend calls this path, but the backend registers `/api/users/users/me` because both the plugin prefix and inner route contain `/users`. | Register the canonical `/api/users/me` only. |
| `PATCH /api/users/me` | Same doubled-path problem. The settings UI is still demo-backed and does not call it. | Fix and test the route; wiring settings remains out of scope. |
| `GET /api/users/me/posts` | Does not exist. Question and university data already exist in the database. | Add an authenticated, owner-only endpoint. |
| `GET /api/users/me/replies` | Does not exist. Reply and parent-question data already exist. | Add an authenticated, owner-only endpoint. |
| `GET /api/users/me/bookmarks` | Does not exist. University, faculty, and program bookmark tables already exist. | Add one authenticated, owner-only, unified endpoint. |
| `GET /api/users/me/quiz-results` | Does not exist as a separate route, but saved quiz results are already returned by `GET /api/users/me`. | Do not add a duplicate endpoint; keep quiz results in `{ profile, savedQuiz: { quizResults } }`. |

## Database conclusion

No new columns are needed for login, logout, profile update, saved quiz results, posts, replies, or bookmarks. The existing user, credential, login-event, quiz-result, question, reply, catalog, translation, and bookmark tables contain the required data.

Registration needs these additions:

- Nullable terms-acceptance timestamp and terms version on `User`.
- Email-verification token storage containing only a token hash, expiry, creation, consumption, and invalidation data.

Existing users must keep null terms fields. Never fabricate historical consent.

## Locked decisions

1. Execute tasks one at a time, in the order below. Stop after each task, report results, and wait for the user's instruction before starting the next task.
2. Frontend fields and dashboard sections determine what must exist. Backend security validation remains authoritative and must be mirrored in frontend validation/messages.
3. Signup role mapping is exactly:
   - Frontend `highSchool` -> backend `user`.
   - Frontend `helpingOut` -> backend `student`.
   - Alumni and experts therefore register as `student` for now.
   - `moderator` and `admin` can never be self-declared.
4. Confirm-password is frontend-only. It is never sent as a stored field, logged, or persisted.
5. Terms acceptance is sent as `termsAccepted: true` plus `termsVersion`, and the server stores the acceptance timestamp and version.
6. Email verification uses generic SMTP, not a provider-specific SDK.
7. `EMAIL_VERIFICATION_ENABLED=false` is the local default so registration works without mail on localhost. Staging and production enable it through deployment environment variables.
8. Placeholder SMTP values are provided for the developer to replace. If verification is enabled while required values are missing or placeholders, backend startup must fail clearly.
9. When verification is disabled, registration creates an active account immediately, sends no mail, creates no token, and truthfully leaves `emailVerified=false`.
10. When verification is enabled, registration creates a pending account and sends a single-use verification link expiring after 24 hours.
11. Existing active but unverified users are grandfathered if verification is later enabled.
12. Dashboard posts and replies include only the owner's `visible` and `pending` items. Exclude `hidden`, `rejected`, and moderation-deleted items. Replies under hidden or rejected questions are also excluded.
13. Dashboard content is owner-only and the owner is always derived from the session, never from a client-supplied user ID.
14. Private dashboard data may be cached only in browser memory for 30 seconds. It must never enter shared/CDN cache, local storage, or session storage.
15. Demo accounts remain build-flag gated and isolated. Demo data must never substitute for a failed or missing real API response.
16. `PATCH /api/users/me` is fixed and tested, but connecting the demo settings UI to it is outside this plan.
17. No agent may commit or push. Only the developers commit and push.

## Task files and execution order

Execute these files sequentially:

1. [Task 01 — Canonical user routes and contracts](./20261221-auth-dashboard-task-01-canonical-user-routes.md) — implemented; canonical-route dependency resolved (focused backend checks remain unrun under backend command authorization).
2. [Task 02 — Authenticated principal and account-status enforcement](./20261221-auth-dashboard-task-02-authenticated-principal.md)
3. [Task 03 — Owner-only dashboard content APIs](./20261221-auth-dashboard-task-03-dashboard-content-apis.md)
4. [Task 04 — Database terms and email-verification tokens](./20261221-auth-dashboard-task-04-database-terms-verification-tokens.md)
5. [Task 05 — SMTP configuration and verification toggle](./20261221-auth-dashboard-task-05-smtp-verification-toggle.md)
6. [Task 06 — Registration backend contract and service](./20261221-auth-dashboard-task-06-registration-backend.md)
7. [Task 07 — Email verification and resend flow](./20261221-auth-dashboard-task-07-email-verification-flow.md)
8. [Task 08 — Frontend registration and login errors](./20261221-auth-dashboard-task-08-frontend-registration-login-errors.md)
9. [Task 09 — Frontend dashboard content tabs](./20261221-auth-dashboard-task-09-frontend-dashboard-content.md)
10. [Task 10 — Tests, documentation, and final validation](./20261221-auth-dashboard-task-10-tests-docs-final-validation.md)

Dependency summary:

- Task 02 depends on Task 01.
- Task 03 depends on Tasks 01 and 02.
- Task 04 is the database foundation for Tasks 06 and 07.
- Task 05 is the configuration/mail foundation for Tasks 06 and 07.
- Task 06 depends on Tasks 02, 04, and 05.
- Task 07 depends on Tasks 04, 05, and 06.
- Task 08 depends on Tasks 06 and 07.
- Task 09 depends on Tasks 01 and 03; execute it after Task 08 to preserve the one-task-at-a-time sequence.
- Task 10 depends on Tasks 01-09.

## Global guards for every implementation task

- Before editing, read the repository `AGENTS.md`, the relevant `frontend/AGENTS.md` or `backend/ai/AGENTS.md`, the relevant blueprint sections, and the current branch tracker for every area touched.
- Inspect `git status` before editing. The worktree may already contain unrelated developer changes. Preserve them; do not reset, revert, overwrite, stage, commit, or push anything.
- Modify only files required by the current task. Do not opportunistically refactor adjacent modules.
- Append every implementation action to the appropriate branch tracker using the actual Europe/Sarajevo date/time and this format: `YYYY-MM-DD HH:mm CET/CEST | Actor | Action | Result`.
- If a task spans frontend and backend, update both trackers.
- Backend guidance says not to run shell commands, tests, or builds unless explicitly asked. During implementation, run only the checks listed in the current task and only when the user's execution instruction authorizes them; otherwise stop and ask before running backend checks.
- Never print, log, document, or commit passwords, session tokens, verification tokens, SMTP credentials, database credentials, or Redis credentials.
- Never store passwords, session tokens, or verification tokens in browser storage.
- Backend authorization is authoritative. Frontend route guards are only a user-experience layer.
- Keep Bosnian as the default frontend locale with unprefixed URLs; English URLs use `/en`. Every new user-facing string needs matching Bosnian and English copy.
- Preserve user-authored text in its original language. Do not translate posts, replies, names, or bios.
- Do not add a separate quiz-results endpoint.
- Do not create bookmark create/delete endpoints in this plan; only the dashboard bookmark list is in scope.
- Do not wire the demo settings UI to `PATCH /api/users/me` in this plan.
- If implementation evidence contradicts a task file, stop at the checkpoint, report the exact contradiction, and ask the user before changing the locked contract.

## Final acceptance criteria

The full plan is complete only when all of the following are true:

- Every canonical route above is registered exactly once and the doubled `/api/users/users/me` route is absent.
- Registration works with verification disabled and with SMTP verification enabled.
- Pending users cannot log in while verification is enabled; verified users become active and can log in.
- Terms acceptance and version are stored for new registrations.
- Login, logout, session checking, profile loading, and profile updating use the frontend's expected contracts.
- Dashboard posts, replies, bookmarks, and quiz results render real owner-only data with loading, empty, error, retry, and pagination states where applicable.
- Hidden, rejected, and moderation-deleted own content does not appear in the dashboard.
- Demo mode remains isolated and production builds keep it disabled.
- Backend tests, typecheck, and build pass when authorized.
- Frontend focused tests, Biome CI, typecheck, build, both demo-flag builds, and `git diff --check` pass.
- Manual local and SMTP-catcher or staging verification are recorded without claiming checks that were not run.
- Documentation and branch trackers reflect the final contracts and unresolved deployment inputs.
- Nothing has been committed or pushed by an agent.
