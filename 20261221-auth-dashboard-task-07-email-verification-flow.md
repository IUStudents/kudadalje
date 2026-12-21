# Task 07 — Email Verification and Resend Flow

Status: Not started. This file is a plan only until the user explicitly instructs an agent to execute Task 07.

Depends on: Tasks 04, 05, and 06.
Blocks: Task 08.
Checkpoint: Stop after this task and report before starting Task 08.

## Objective

Implement the complete verification-token lifecycle and bilingual frontend verification page:

- `POST /api/auth/verify-email`
- `POST /api/auth/resend-verification`
- Frontend route `/signup/verification` for Bosnian and `/en/signup/verification` for English.

Registration navigation to this page is wired in Task 08, but the page and APIs must be complete in this task.

## Verify-email contract

Request:

```json
{ "token": "raw-base64url-token" }
```

Success returns `200` JSON and creates no session:

```json
{ "verified": true }
```

Rules:

- Hash the submitted token with SHA-256 and look up only the hash.
- Token must exist, be unconsumed, not invalidated, and not expired.
- Expired, consumed, invalidated, malformed, and unknown tokens all return the same generic `400` code: `verification_token_invalid_or_expired`.
- Successful verification transactionally consumes the token and sets `emailVerified=true`.
- If the user status is `pending`, set it to `active`.
- If the user is suspended or deactivated, set `emailVerified=true` but do not override suspended/deactivated state.
- A token can succeed only once, including under concurrent requests.
- Verification never creates a session or sets auth cookies.
- Raw token is never logged or persisted by frontend or backend.

## Resend-verification contract

Request:

```json
{ "email": "amina@example.com" }
```

For every syntactically valid email, return generic `202`:

```json
{ "accepted": true }
```

Rules:

- Normalize email by trimming and lowercasing.
- Return the same `202` for unknown email, already verified/active account, suspended/deactivated account, cooldown, disabled verification mode, and mail-send failure.
- Only send mail when verification is enabled, the account exists, status is `pending`, email is unverified, and the account is not deactivated.
- Enforce a 60-second cooldown based on the latest token creation time for that user.
- During cooldown, create no token and send no mail, but still return generic `202`.
- After cooldown, transactionally invalidate earlier unconsumed tokens and create a new hashed token expiring in 24 hours.
- Send mail after the token transaction commits.
- If mail fails, keep the new token, log only sanitized metadata, and still return generic `202`.
- Invalid email syntax may return `400 validation_failed`; do not reveal account existence.
- Apply existing rate-limit infrastructure where appropriate without changing the generic response shape.

## Frontend verification page

Route files/components should follow existing frontend conventions, expected approximately:

- `frontend/src/routes/{-$locale}/signup/verification.tsx`
- A dedicated auth verification component under `frontend/src/components/auth/`.
- API client functions/types in `frontend/src/lib/api.ts`.
- Bosnian and English copy in `frontend/content/locale/bs/auth.json` and `frontend/content/locale/en/auth.json`.

Page behavior:

- If a `token` query parameter exists, capture it once, immediately remove it from the visible URL with history replacement, and submit it once to `POST /api/auth/verify-email`.
- Prevent duplicate submission from React strict-mode/effect re-entry or double clicks.
- Never store the token in local storage, session storage, cookies, analytics, or logs.
- Show loading, success, invalid/expired, and service-error states.
- On success, offer a locale-preserving link/button to login; do not auto-login.
- If no token exists, show an explanation and resend form.
- Resend form accepts email, shows pending state, and always shows the same generic accepted message for syntactically valid submissions.
- Invalid/expired token state also offers resend.
- Service failure offers retry for verification when a token is still held in memory, and resend as an alternative.
- Preserve locale in login/signup links.
- Add matching Bosnian and English copy for every state.

## Read before editing

- Repository `AGENTS.md`, `backend/ai/AGENTS.md`, frontend `AGENTS.md`, relevant blueprints, and both branch trackers.
- Task 04 token schema, Task 05 mail/config interface, and Task 06 registration implementation.
- Backend auth contract/routes/service/repository/mapper.
- Frontend API client, auth page/form patterns, locale loading, and route conventions.
- Existing frontend auth/dashboard tests.

## Allowed change area

- Backend auth verification/resend contract, routes, service, and repository.
- Frontend verification route/component, API client, auth translations, and focused tests.
- Frontend/backend trackers and documentation.

Do not change registration fields, dashboard tabs, settings, or demo behavior in this task.

## Subtasks

### 7.1 Record the baseline

- [ ] Inspect `git status`, preserve unrelated changes, and append Task 07 start entries to frontend and backend trackers.
- [ ] Confirm Tasks 04, 05, and 06 are complete.
- [ ] Confirm the exact localized verification route convention before creating files.
- [ ] Confirm registration mail links point to the same route shape.

### 7.2 Add backend contracts

- [ ] Define verify-email body schema with a bounded non-empty token string.
- [ ] Define verify-email success response `{ verified: true }`.
- [ ] Define resend body schema with normalized valid email.
- [ ] Define resend response `{ accepted: true }`.
- [ ] Reuse stable problem-error codes from Task 06.

### 7.3 Implement token verification transactionally

- [ ] Hash the submitted token before repository lookup.
- [ ] In one transaction, claim/consume only an unconsumed, non-invalidated, unexpired token.
- [ ] Guard against concurrent verification so only one request succeeds.
- [ ] Update the user email-verified flag and pending-to-active transition in the same transaction.
- [ ] Preserve suspended/deactivated state.
- [ ] Roll back token consumption if the user update fails.
- [ ] Return generic invalid/expired error for every unusable token.
- [ ] Create no session and set no cookies.

### 7.4 Implement resend safely

- [ ] Normalize email and look up the account without revealing existence.
- [ ] Check verification toggle, pending/unverified/not-deactivated eligibility, and 60-second cooldown.
- [ ] If eligible and outside cooldown, invalidate old unconsumed tokens and create a new hashed token transactionally.
- [ ] Build the localized verification URL using the account locale.
- [ ] Send mail after commit.
- [ ] Return generic `202` for every syntactically valid email outcome.
- [ ] Log only sanitized operational metadata; never log email token, raw token, SMTP credentials, or verification URL.

### 7.5 Register backend routes

- [ ] Add `POST /api/auth/verify-email`.
- [ ] Add `POST /api/auth/resend-verification`.
- [ ] Attach request/response schemas.
- [ ] Do not require authentication for either route.
- [ ] Apply existing rate limiting where the project convention supports it.
- [ ] Ensure route handlers delegate business rules to the service.

### 7.6 Add frontend API client functions

- [ ] Add typed `verifyEmail(token)` and `resendVerification(email)` functions.
- [ ] Send JSON with credentials included and `cache: "no-store"` consistent with the existing API client.
- [ ] Preserve stable backend error code/status in the frontend API error type.
- [ ] Never log or persist token/email beyond the immediate request and form state.

### 7.7 Build the bilingual verification page

- [ ] Create the localized verification route.
- [ ] Capture and remove the token query parameter immediately.
- [ ] Submit the token exactly once.
- [ ] Implement loading, success, invalid/expired, service-error/retry, no-token, and resend states.
- [ ] Implement resend pending and generic accepted states.
- [ ] Link success to locale-preserving login.
- [ ] Add matching Bosnian and English translations.
- [ ] Ensure keyboard focus, labels, alerts/status roles, and disabled pending states are accessible.
- [ ] Ensure the page works when opened directly without a token.
- [ ] Ensure refreshing after token removal does not resubmit a consumed token.

### 7.8 Add focused tests

Backend:

- [ ] Valid token verifies once, activates pending user, sets email-verified, creates no session.
- [ ] Reused token fails generically.
- [ ] Expired, invalidated, malformed, and unknown tokens fail with the same code.
- [ ] Concurrent verification allows only one success.
- [ ] Suspended/deactivated user becomes email-verified without losing that account state.
- [ ] Resend returns generic `202` for unknown, active, verified, suspended, deactivated, cooldown, disabled-mode, and mail-failure cases.
- [ ] Eligible resend invalidates old token, creates new hashed token, and sends localized mail.
- [ ] Cooldown resend creates no token and sends no mail.
- [ ] Invalid email syntax returns validation error without account disclosure.

Frontend:

- [ ] API client sends exact verify/resend payloads.
- [ ] Token is removed from URL and submitted once.
- [ ] Success, invalid/expired, service-error, no-token, and resend states render correct localized copy.
- [ ] Login link preserves locale.
- [ ] Token is not written to browser storage or console.
- [ ] Translation keys match between Bosnian and English.

### 7.9 Verify and document

- [ ] Run only authorized backend tests/typecheck/build.
- [ ] Run focused frontend tests, Biome, typecheck, and build as required by frontend guidance.
- [ ] Run `git diff --check`.
- [ ] Record implementation and verification results in both trackers.
- [ ] Stop and report. Do not start Task 08 without user instruction.

## Guards and assumptions

- Raw tokens exist only in the email link, page memory, and immediate POST body.
- Only token hashes are stored.
- Verification is single-use and expires after 24 hours.
- Resend is enumeration-safe and cooldown-limited.
- Verification never auto-logs the user in.
- Suspended/deactivated state is not overridden by email verification.
- Bosnian verification URL is unprefixed; English uses `/en`.
- Preserve unrelated worktree changes.
- Do not commit or push.

## Acceptance criteria

- Verify and resend endpoints match the exact contracts above.
- Token lifecycle is transactional, single-use, expiring, and resend-invalidating.
- Frontend page handles token, no-token, success, failure, and resend states bilingually.
- No token persistence/logging occurs.
- Focused tests and authorized checks pass or unrun checks are explicitly reported.
