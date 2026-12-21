# Task 10 — Tests, Documentation, and Final Validation

Status: Not started. This file is a plan only until the user explicitly instructs an agent to execute Task 10.

Depends on: Tasks 01-09.
Blocks: Nothing; this is the final task.
Checkpoint: Stop after final validation and report. Do not commit or push.

## Objective

Prove the complete auth, registration verification, profile, and dashboard-content flow works end to end; update documentation and trackers; and report any remaining deployment inputs or unverified behavior precisely.

## Route acceptance matrix

Verify every route below:

| Route | Expected result |
| --- | --- |
| `GET /api/auth/me` | `200 { user }` for valid session; `401` for guest/invalid account session |
| `POST /api/auth/login` | `200 { user }`, cookies set; stable invalid/pending/suspended errors |
| `POST /api/auth/logout` | Session revoked, cookies cleared, `303` to `/`; stale-account logout still works |
| `POST /api/auth/register` | `201` JSON, no session; disabled/sent/mail-failed modes correct |
| `POST /api/auth/verify-email` | `200 { verified: true }` once; generic invalid/expired error otherwise |
| `POST /api/auth/resend-verification` | Generic `202` for every syntactically valid email |
| `GET /api/users/me` | `200 { profile, savedQuiz: { quizResults } }`, owner-only |
| `PATCH /api/users/me` | Updates allowed profile fields for session owner only |
| `GET /api/users/me/posts` | Owner-only visible/pending posts, paginated |
| `GET /api/users/me/replies` | Owner-only visible/pending replies under visible/pending questions, paginated |
| `GET /api/users/me/bookmarks` | Owner-only unified localized bookmarks, paginated |
| `GET /api/users/users/me` | Not registered |
| `GET /api/users/me/quiz-results` | Not added; quiz results remain in `/api/users/me` |

## Read before validating

- Repository `AGENTS.md`, frontend `AGENTS.md`, `backend/ai/AGENTS.md`, relevant blueprints, and both branch trackers.
- Main plan: `20261221-auth-dashboard-api-fix-plan.md`
- Task files 01-09 and their completion reports.
- Source plan: `frontend/ai/20261218-auth-dashboard-implementation-plan.md`
- Backend environment example and deployment configuration documentation.
- Frontend/backend test files changed by Tasks 01-09.

## Allowed change area

- Tests needed to close acceptance gaps.
- Documentation, implementation plan status, configuration instructions, and branch trackers.
- Small bug fixes only when final validation proves a Task 01-09 acceptance criterion is broken; record the fix under the relevant task and re-run affected checks.

Do not add new features, new routes, settings UI wiring, bookmark mutations, or provider-specific mail integration in this task.

## Subtasks

### 10.1 Record the baseline

- [ ] Inspect `git status` and preserve unrelated changes.
- [ ] Append Task 10 start entries to frontend and backend trackers.
- [ ] Confirm Tasks 01-09 completion reports and changed-file lists.
- [ ] List any checks earlier tasks explicitly did not run.
- [ ] Confirm no agent has committed or pushed.

### 10.2 Backend automated validation

Run only with explicit execution authorization under backend guidance:

- [ ] Backend unit/integration tests.
- [ ] Backend typecheck.
- [ ] Backend production build.
- [ ] Route-registration tests for the full acceptance matrix.
- [ ] Auth tests for login, logout, session expiry, pending, suspended, deactivated, deleted, role loading, and remember-me.
- [ ] Registration tests for both roles, terms storage, duplicate conflicts, validation, disabled mode, enabled mode, and mail failure.
- [ ] Verification tests for token hash storage, expiry, single use, invalidation, resend cooldown, generic resend, and activation.
- [ ] Dashboard API tests for owner isolation, status filtering, pagination, bookmark localization/fallback, and deleted catalog exclusion.
- [ ] Profile tests for GET/PATCH contract and owner isolation.
- [ ] Configuration tests for SMTP placeholders and verification toggle.
- [ ] Record exact pass/fail counts and any skipped tests.

### 10.3 Frontend automated validation

- [ ] Focused auth/dashboard tests.
- [ ] Biome CI from `frontend/`.
- [ ] `npm run check` from `frontend/`.
- [ ] `npm run build` from `frontend/`.
- [ ] Build with `VITE_SHOW_DEMO_ACCOUNTS=true`.
- [ ] Build with `VITE_SHOW_DEMO_ACCOUNTS=false`.
- [ ] Translation-key parity for auth and profile namespaces.
- [ ] Tests for registration payload/role mapping, verification page, login errors, dashboard tabs, cache, load-more, links, and demo isolation.
- [ ] `git diff --check` from repository root.
- [ ] Record exact pass/fail counts and any skipped tests.

### 10.4 Migration and configuration validation

- [ ] Confirm the Task 04 migration is additive and sorts after prior migrations.
- [ ] If a disposable database is authorized, apply migrations from the previous schema and verify existing users retain null terms fields.
- [ ] Confirm generated Prisma types match the schema.
- [ ] Confirm local defaults have `EMAIL_VERIFICATION_ENABLED=false` and placeholder SMTP values.
- [ ] Confirm staging/production configuration can enable verification and inject real SMTP secrets without committing them.
- [ ] Confirm enabled mode fails startup with placeholder SMTP config.
- [ ] Confirm disabled mode starts and registers without SMTP.
- [ ] Do not apply migrations or enable verification on staging/production as part of this task unless the user explicitly instructs deployment work.

### 10.5 Manual local flow with verification disabled

Using a local environment and a disposable test account:

- [ ] Register a high-school user and confirm backend role is `user`.
- [ ] Register a helping-out user and confirm backend role is `student`.
- [ ] Confirm terms timestamp/version are stored.
- [ ] Confirm no verification email/token is required.
- [ ] Log in with email and with username.
- [ ] Confirm wrong password, pending-state handling where applicable, suspended handling where test data allows, and service-failure messaging.
- [ ] Open dashboard in Bosnian and English.
- [ ] Confirm profile, quiz results, posts, replies, and bookmarks render real data or correct empty states.
- [ ] Confirm hidden/rejected own content does not appear.
- [ ] Confirm load-more works when enough test data exists.
- [ ] Log out and confirm dashboard redirects to locale-preserving login.
- [ ] Confirm demo mode, when enabled locally, remains separate from the real account.

### 10.6 Manual SMTP verification flow

Using a local SMTP catcher or staging SMTP account supplied by the developer:

- [ ] Set `EMAIL_VERIFICATION_ENABLED=true` and real/catcher SMTP values outside Git.
- [ ] Register a new account and confirm it is pending.
- [ ] Confirm login before verification returns the pending-verification message after correct password.
- [ ] Confirm wrong password does not reveal pending status.
- [ ] Open the email link and confirm the token is removed from the visible URL.
- [ ] Confirm verification succeeds once and does not auto-login.
- [ ] Confirm reusing the link fails generically.
- [ ] Log in after verification and reach the dashboard.
- [ ] Test resend cooldown and confirm the newest link works while older links fail.
- [ ] Test expired/invalid token copy and resend recovery.
- [ ] Confirm Bosnian and English verification emails/pages.
- [ ] Confirm no raw token or SMTP credential appears in logs or tracker entries.

### 10.7 Security review

- [ ] Passwords are hashed and never logged/persisted by frontend.
- [ ] Session and auth-token cookies remain HTTP-only, SameSite=Lax, path `/`, and Secure in production configuration.
- [ ] Verification tokens are random, hashed at rest, expiring, single-use, and invalidated on resend.
- [ ] Resend and login errors do not enable practical account enumeration beyond locked decisions.
- [ ] Dashboard/profile endpoints derive owner from session and enforce current account status/role.
- [ ] Private API requests use credentials and no-store; dashboard cache is memory-only for 30 seconds.
- [ ] Caddy/shared cache does not cache private API responses.
- [ ] SMTP secrets and local `.env` values are absent from Git diff, docs, tests, and logs.
- [ ] Demo accounts are disabled in production build configuration.
- [ ] Redis deployment exposure/access controls are either confirmed or explicitly listed as an unresolved deployment follow-up.

### 10.8 Documentation updates

- [ ] Update `frontend/ai/20261218-auth-dashboard-implementation-plan.md` to mark resolved backend dependencies accurately.
- [ ] Correct any backend blueprint statement claiming registration sets a session cookie.
- [ ] Document final auth, registration, verification, profile, and dashboard-content contracts.
- [ ] Document SMTP variables, placeholder replacement, local disabled mode, and staging/production enabled mode.
- [ ] Document that quiz results remain in `/api/users/me` and no separate endpoint exists.
- [ ] Document that settings UI wiring to `PATCH /api/users/me` remains future work.
- [ ] Update frontend and backend branch trackers with final verification results and unresolved items.
- [ ] Do not claim manual, SMTP, migration, or live checks that were not actually run.

### 10.9 Final report

Report:

- [ ] Tasks completed.
- [ ] Routes added/fixed and routes intentionally not added.
- [ ] Database migration added.
- [ ] Configuration variables the developer must set for staging/production SMTP.
- [ ] Automated checks run with pass/fail counts.
- [ ] Manual flows verified.
- [ ] Checks not run and why.
- [ ] Remaining deployment inputs or follow-ups.
- [ ] Confirmation that nothing was committed or pushed by an agent.

## Guards and assumptions

- Final validation does not authorize deployment, production migration, or enabling SMTP in production.
- Real SMTP credentials are supplied by the developer through environment/secrets only.
- Disposable test accounts/data must not pollute production.
- No new feature scope in final validation.
- Preserve unrelated worktree changes.
- Do not commit or push.

## Acceptance criteria

- Every route in the acceptance matrix behaves as specified.
- Automated backend/frontend checks pass or unrun checks are explicitly reported with reasons.
- Local disabled-verification flow is manually verified.
- SMTP enabled flow is manually verified with a catcher/staging account or explicitly reported as blocked on developer-supplied SMTP values.
- Documentation and trackers match final behavior.
- Remaining deployment inputs are listed precisely.
- Nothing has been committed or pushed by an agent.
