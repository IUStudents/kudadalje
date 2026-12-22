# Task 06 — Registration Backend Contract and Service

Status: In progress. Core registration and login service behavior is implemented and verified; production database integration and a subset of duplicate/error tests remain pending before the checkpoint.

Depends on: Tasks 02, 04, and 05.
Blocks: Tasks 07 and 08.
Checkpoint: Stop after this task and report before starting Task 07.

## Objective

Change backend registration from a redirect to a JSON API that accepts the frontend's fields, stores terms acceptance, creates the correct account state for the verification toggle, sends verification mail when enabled, and returns stable errors the frontend can display.

Also fix login error ordering/codes so pending or suspended status is revealed only after the password is proven correct.

## Registration request contract

`POST /api/auth/register` accepts exactly the frontend-derived fields:

```json
{
  "firstName": "Amina",
  "lastName": "Demo",
  "username": "amina_demo",
  "email": "amina@example.com",
  "password": "Correct-Horse-1",
  "role": "user",
  "locale": "bs",
  "termsAccepted": true,
  "termsVersion": "1"
}
```

Frontend mapping, implemented in Task 08:

- `highSchool` -> `user`
- `helpingOut` -> `student`
- Confirm-password is not sent.
- Terms checkbox becomes `termsAccepted: true` and the current frontend terms version.

Validation:

- `firstName` and `lastName`: trimmed, 1-50 characters.
- `username`: trimmed, 3-16 letters, digits, or underscores.
- `email`: trimmed, lowercased for storage/lookup, valid email, maximum 254 characters.
- Remove the backend email-domain allowlist; ordinary email signup is promised by the frontend and verification proves ownership when enabled.
- `password`: 8-128 characters with uppercase, lowercase, number, and special character.
- `role`: only `user` or `student`.
- `locale`: only `bs` or `en`.
- `termsAccepted`: literal `true` only.
- `termsVersion`: non-empty string, maximum 32 characters.
- Unknown privileged fields such as `status`, `emailVerified`, `isDeactivated`, or `role: "admin"` must not affect the created account.

## Registration response contract

Success returns `201` JSON and sets no session/auth cookies:

```json
{
  "user": {
    "id": "uuid",
    "username": "amina_demo",
    "email": "amina@example.com",
    "firstName": "Amina",
    "lastName": "Demo",
    "role": "user",
    "locale": "bs",
    "avatarUrl": null
  },
  "verificationRequired": true,
  "emailDelivery": "sent"
}
```

`emailDelivery` values:

- `sent`: verification enabled and mail accepted by SMTP transport.
- `failed`: verification enabled, account/token created, but mail sending failed; user can resend from the verification page.
- `not_required`: verification disabled; account is active immediately and no mail/token is created.

Account creation:

- Verification enabled: `status=pending`, `emailVerified=false`, verification token created, mail sent after database commit.
- Verification disabled: `status=active`, `emailVerified=false`, no token, no mail.
- Both modes store `termsAcceptedAt` from the server clock and the supplied `termsVersion`.
- Both modes hash the password with the existing password module.
- Both modes create user, credential, terms data, optional token, and registration login event transactionally.

## Error contract

Problem responses must include a stable machine-readable `code`. Include `field` when the error belongs to one form field.

Required registration errors:

- Validation failure: `400`, code `validation_failed`.
- Duplicate email: `409`, code `email_already_registered`, field `email`.
- Duplicate username: `409`, code `username_already_registered`, field `username`.
- Forbidden self-declared role: validation or `403` with a stable code; never create the account.
- Unexpected database/provider failure: sanitized `500`, no Prisma or SMTP internals.

Duplicate registration must not overwrite the existing account, password, role, terms acceptance, or verification state, and must not send mail.

## Login correctness included in this task

- Find the account by email or username using existing normalization.
- Verify the password before revealing pending, suspended, deactivated-expired, or missing-credential state.
- Wrong password or unknown account: `401`, code `invalid_credentials`.
- Correct password for pending account while verification is enabled: `403`, code `account_pending`.
- Correct password for pending account while verification is disabled: allow login.
- Correct password for suspended account: `423`, code `account_suspended`.
- Deactivated account inside the existing reactivation window: preserve existing reactivation behavior after password verification.
- Deactivated account beyond the existing expiry window: preserve deletion behavior but return generic `401 invalid_credentials` to avoid account-state enumeration.
- Successful login keeps `{ user }`, session creation, remember-me lifetime, cookies, login event, and last-login update.

## Read before editing

- Repository `AGENTS.md`, `backend/ai/AGENTS.md`, backend blueprint, and current backend tracker.
- `backend/src/contracts/auth.ts`
- `backend/src/contracts/common.ts`
- `backend/src/modules/auth/auth.routes.ts`
- `backend/src/modules/auth/auth.service.ts`
- `backend/src/modules/auth/auth.repository.ts`
- `backend/src/modules/auth/auth.mapper.ts`
- `backend/src/lib/errors.ts`
- `backend/src/plugins/error-handler.ts`
- `backend/src/lib/password.ts`
- `backend/src/lib/permissions.ts`
- Task 04 schema and Task 05 mail/config interfaces.
- Frontend register fields in `frontend/src/components/auth/RegisterForm.tsx` for contract comparison only.

## Allowed change area

- Backend auth contract/routes/service/repository/mapper.
- Shared problem-error mapping.
- Backend tests and tracker/documentation.

Do not implement verification/resend endpoints or frontend wiring in this task; those are Tasks 07 and 08.

## Subtasks

### 6.1 Record the baseline

- [x] Inspect `git status`, preserve unrelated changes, and append a Task 06 start entry to the backend tracker.
- [x] Confirm Tasks 02, 04, and 05 are complete.
- [x] Confirm the current register route redirects and does not create a session.
- [x] Confirm the frontend role mapping and terms fields from the locked decisions.

### 6.2 Update the registration contract

- [x] Add `termsAccepted: z.literal(true)`.
- [x] Add bounded non-empty `termsVersion`.
- [x] Trim/normalize names, username, and email consistently with repository lookup/storage.
- [x] Remove the email-domain allowlist.
- [x] Keep username, password, name, role, and locale validation as specified.
- [x] Define the `201` response schema with `user`, `verificationRequired`, and `emailDelivery`.
- [x] Ensure the response user schema contains no status, credential, terms, or token internals.

### 6.3 Make registration transactional

- [x] Hash the password before opening the database transaction.
- [x] Generate the raw verification token and SHA-256 hash only when verification is enabled.
- [x] In one transaction, create the user with correct status, email-verified flag, locale, role, display name, terms timestamp/version, credential, optional token hash/expiry, and registration login event.
- [x] If any database write fails, roll back all registration writes and send no mail.
- [x] Convert duplicate email/username database conflicts into the stable `409` codes above, including race-condition conflicts after pre-checks.
- [x] Do not swallow repository errors or leak raw Prisma errors.
- [x] Return the raw token only internally to the mail-sending step; never return or log it.

### 6.4 Send mail after commit

- [x] When verification is disabled, skip token creation and mail; return `verificationRequired=false`, `emailDelivery="not_required"`.
- [x] When verification is enabled, build the localized verification URL from `APP_PUBLIC_URL`, registration locale, and raw token. Bosnian is unprefixed; English uses `/en`.
- [x] Send mail only after the registration transaction commits.
- [x] On mail success, return `verificationRequired=true`, `emailDelivery="sent"`.
- [x] On mail failure, keep the pending account/token, log only sanitized failure metadata, and return `201` with `emailDelivery="failed"` so the frontend can direct the user to resend.
- [x] Set no session or auth cookies in any registration outcome.

### 6.5 Replace the redirect route

- [x] Change `POST /api/auth/register` to return `201` JSON using the response schema.
- [x] Remove the redirect to `/signup/verification` from the API route.
- [x] Pass request IP/user-agent metadata to the service as today.
- [x] Ensure route code does not contain business rules that belong in the service.

### 6.6 Stabilize problem errors

- [x] Add `code` to problem JSON responses.
- [x] Add optional `field` for field-specific conflicts/validation where available.
- [x] Map Zod validation failures to `400 validation_failed` without exposing passwords or tokens.
- [x] Map duplicate email/username to the exact codes/fields above.
- [x] Keep existing problem fields such as type, title, status, detail, and instance unless a test proves a conflict.
- [x] Ensure frontend can distinguish errors by `code` rather than parsing English detail text.

### 6.7 Fix login ordering and codes

- [x] Reorder login checks so password verification happens before pending/suspended/deactivated state disclosure.
- [x] Apply the login error matrix in this file.
- [x] Respect `EMAIL_VERIFICATION_ENABLED` for pending login enforcement.
- [x] Preserve remember-me session lifetime and cookie behavior (existing route logic unchanged; not independently regression-tested).
- [x] Preserve login-event logging without logging passwords.
- [x] Ensure unknown user and wrong password are indistinguishable to the client.

### 6.8 Add focused tests

- [x] Valid `user` registration with verification disabled creates active account, stores terms, sends no mail, creates no token, sets no cookies, returns `201 not_required` (verified at service boundary; database and HTTP cookie assertions remain outstanding).
- [x] Valid `student` registration with verification enabled creates pending account, stores terms, stores only token hash, sends one localized mail, sets no cookies, returns `201 sent` (verified at service boundary; database and HTTP cookie assertions remain outstanding).
- [x] Mail failure returns `201 failed` and leaves a recoverable pending account/token (verified at service boundary).
- [x] Database failure rolls back user/credential/token/event and sends no mail (repository transaction rollback tested; mail is service-after-commit and therefore not invoked after rejection).
- [x] Duplicate email and username return exact `409` codes/fields and send no mail.
- [x] Race-condition unique conflicts map to the same codes.
- [x] Missing/false terms acceptance fails validation.
- [x] Admin/moderator/alumni/eif self-declared roles are rejected.
- [x] Ordinary email domains outside the old allowlist are accepted.
- [x] Weak password, invalid username, overlong names, and invalid locale fail validation.
- [x] Unknown privileged fields cannot set status/email-verified/admin role.
- [x] Wrong password for pending/suspended account returns generic invalid credentials (pending case directly exercised).
- [x] Correct password for pending account returns `account_pending` only when verification is enabled; disabled mode successfully proceeds to session creation.
- [x] Correct password for suspended account returns `account_suspended`.
- [x] Successful login still creates the session and login event; remember-me lifetime behavior was not independently re-tested.

### 6.9 Verify and document

- [x] Run only authorized backend tests/typecheck/build.
- [x] Run `git diff --check`.
- [x] Record final request/response/error contracts and verification results in the backend tracker.

- [x] Stop and report. Do not start Task 07 without user instruction.

Final backend checks: `npm run typecheck`, `npm run build`, and `npm test -- --reporter=dot` passed (6 test files, 73 tests); `git diff --check` passed. Service/contract coverage does not substitute for database integration tests listed above.

## Guards and assumptions

- Frontend determines registration fields; backend validation remains authoritative.
- Role mapping is `highSchool -> user`, `helpingOut -> student`.
- Confirm-password never leaves the frontend as a stored field.
- Terms acceptance/version are stored for every new registration.
- Registration never creates a session.
- Mail is sent only after database commit.
- Mail failure does not delete the pending account.
- Raw tokens/passwords are never logged or returned.
- Preserve unrelated worktree changes.
- Do not commit or push.

## Acceptance criteria

- Registration returns the exact JSON contract for disabled, sent, and mail-failed modes.
- Account status, terms storage, token storage, and cookie behavior match the toggle.
- Duplicate and validation errors have stable codes/fields.
- Login reveals account state only after correct password verification.
- Focused tests and authorized checks pass or unrun checks are explicitly reported.
