# Task 08 — Frontend Registration Wiring and Login Errors

Status: Not started. This file is a plan only until the user explicitly instructs an agent to execute Task 08.

Depends on: Tasks 06 and 07.
Blocks: Task 09 in the required sequence.
Checkpoint: Stop after this task and report before starting Task 09.

## Objective

Wire the existing signup form to `POST /api/auth/register`, map frontend roles/terms to the backend contract, handle pending and server errors accessibly, navigate correctly for verification enabled/disabled modes, and distinguish login account-state errors.

## Locked frontend-to-backend mapping

| Frontend field | Backend field/value |
| --- | --- |
| First name | `firstName`, trimmed |
| Last name | `lastName`, trimmed |
| Username | `username`, trimmed |
| Email | `email`, trimmed; backend lowercases |
| Password | `password` |
| Confirm password | Frontend validation only; never sent |
| Role `highSchool` | `role: "user"` |
| Role `helpingOut` | `role: "student"` |
| Current route locale | `locale: "bs"` or `"en"` |
| Terms checkbox checked | `termsAccepted: true` |
| Frontend terms constant | `termsVersion: "1"` initially |

Define the initial terms version in one frontend location, preferably exported from the API/auth client module, so a future legal-version change updates one constant.

## Registration UX contract

- Local validation mirrors backend rules so a locally valid form is not unexpectedly rejected.
- Submit button shows pending copy and is disabled while the request is in flight.
- Duplicate submissions are prevented.
- Server field errors are shown on the matching field when backend returns `field`.
- Duplicate email/username messages are bilingual and field-specific.
- Validation, conflict, and service failures are distinct.
- Password and confirm-password are cleared after success; they are never persisted or logged.
- On `verificationRequired=false`, navigate to locale-preserving login and show a bilingual account-created/sign-in message.
- On `verificationRequired=true` and `emailDelivery="sent"`, navigate to locale-preserving verification page and show check-email guidance.
- On `verificationRequired=true` and `emailDelivery="failed"`, navigate to locale-preserving verification page and show resend guidance.
- Do not auto-login after registration in either mode.
- Demo account controls remain login-only and isolated; registration never creates a demo session.

## Login UX contract

Distinguish by backend error `code`, not by parsing detail text:

- `invalid_credentials`: existing invalid email/password message.
- `account_pending`: bilingual verify-email message with a locale-preserving link/action to the verification/resend page.
- `account_suspended`: bilingual suspended-account message.
- Validation failure: bilingual check-credentials/format message if it can occur from the login form.
- Network/service failure: existing service-error message.
- Successful login continues to the locale-preserving dashboard and clears demo viewer state as already implemented.

## Validation mirroring

Frontend signup validation must match Task 06:

- First/last name required after trim, maximum 50 characters.
- Username 3-16 letters, digits, or underscores; no spaces or other punctuation.
- Email syntactically valid and maximum 254 characters; no frontend domain allowlist.
- Password 8-128 characters with uppercase, lowercase, number, and special character.
- Confirm password required and equal to password.
- Role required.
- Terms checkbox required.
- Every validation message exists in Bosnian and English.

## Read before editing

- Repository `AGENTS.md`, frontend `AGENTS.md`, frontend blueprint/localization guide, and current frontend tracker.
- `frontend/src/lib/api.ts`
- `frontend/src/components/auth/AuthPage.tsx`
- `frontend/src/components/auth/RegisterForm.tsx`
- `frontend/src/components/auth/LoginForm.tsx`
- `frontend/src/components/auth/PasswordField.tsx`
- Verification page/API functions from Task 07.
- `frontend/content/locale/bs/auth.json`
- `frontend/content/locale/en/auth.json`
- `frontend/tests/authDashboard.test.mjs`

## Allowed change area

- Frontend API client auth types/functions/error handling.
- Auth page, register form, and login form/error presentation.
- Auth translations.
- Focused frontend tests.
- Frontend tracker/documentation.

Do not change backend contracts, dashboard tabs, settings, or demo account data in this task.

## Subtasks

### 8.1 Record the baseline

- [ ] Inspect `git status`, preserve unrelated changes, and append a Task 08 start entry to the frontend tracker.
- [ ] Confirm Tasks 06 and 07 contracts are implemented.
- [ ] Confirm the register form currently submits to a no-op and identify the exact replacement point.
- [ ] Confirm current login error mapping and demo isolation behavior.

### 8.2 Extend the API client

- [ ] Add `RegisterRequest`, `RegisterResponse`, and email-delivery types matching Task 06.
- [ ] Add `register(input)` calling `POST /api/auth/register` with JSON, credentials included, and `cache: "no-store"`.
- [ ] Extend API errors to preserve HTTP status, backend `code`, and optional `field`.
- [ ] Keep unauthenticated, network, protocol, and generic API errors distinguishable.
- [ ] Export the initial terms-version constant from one location.
- [ ] Never log request bodies, passwords, tokens, or server error details containing sensitive data.

### 8.3 Change RegisterForm submission contract

- [ ] Change `onSubmit` from a no-argument callback to a typed async payload callback, or use an equivalent typed design consistent with LoginForm.
- [ ] Collect first name, last name, username, email, password, role, and terms from the form.
- [ ] Map `highSchool` to `user` and `helpingOut` to `student` in one tested place.
- [ ] Include current locale, `termsAccepted: true`, and terms version.
- [ ] Exclude confirm-password from the payload.
- [ ] Add pending prop/state, disable submit while pending, and show bilingual pending copy.
- [ ] Prevent duplicate submit while pending.
- [ ] Preserve non-password field values after server failure.
- [ ] Clear password and confirm-password after success.

### 8.4 Mirror backend validation

- [ ] Update name validation for trim and maximum length.
- [ ] Update username validation to the exact backend pattern.
- [ ] Update email validation for syntax and maximum length without a domain allowlist.
- [ ] Update password validation for length and character classes.
- [ ] Keep confirm-password, role, and terms validation.
- [ ] Add or update matching Bosnian and English messages for every rule.
- [ ] Ensure error focus/scroll behavior remains accessible.

### 8.5 Handle registration server outcomes

- [ ] In `AuthPage`, replace the register no-op with the real API call.
- [ ] Map backend `field` errors to the corresponding form field.
- [ ] Map duplicate email/username codes to bilingual field messages.
- [ ] Map validation and service failures to distinct bilingual general messages.
- [ ] On verification disabled, navigate to locale-preserving login with account-created guidance.
- [ ] On verification sent, navigate to locale-preserving verification page with check-email guidance.
- [ ] On mail failed, navigate to locale-preserving verification page with resend guidance.
- [ ] Pass only non-sensitive route state; never pass password or token through navigation state.
- [ ] Do not create a demo session or real session after registration.

### 8.6 Distinguish login errors

- [ ] Map login errors by backend `code` and status.
- [ ] Add bilingual pending-verification copy and a locale-preserving verification/resend action.
- [ ] Add bilingual suspended-account copy.
- [ ] Preserve invalid-credentials and service-error behavior.
- [ ] Ensure pending/suspended messages do not appear for wrong-password responses.
- [ ] Preserve successful locale-aware dashboard navigation and demo-state clearing.

### 8.7 Add focused frontend tests

- [ ] Register API call sends exact payload for `highSchool -> user`.
- [ ] Register API call sends exact payload for `helpingOut -> student`.
- [ ] Confirm-password is absent from payload.
- [ ] Terms accepted/version and locale are present.
- [ ] Pending state prevents duplicate registration submission.
- [ ] Duplicate email/username server errors map to correct fields/messages.
- [ ] Verification disabled navigates to login.
- [ ] Verification sent navigates to verification page.
- [ ] Mail failed navigates to verification page with resend guidance.
- [ ] Login invalid, pending, suspended, validation, and service errors render distinct copy/actions.
- [ ] Bosnian and English auth translation keys match and required strings are non-empty.
- [ ] Password/token values are not written to browser storage or console.
- [ ] Demo flag behavior remains unchanged.

### 8.8 Verify and document

- [ ] Run focused frontend tests.
- [ ] Run Biome CI, `npm run check`, and `npm run build` from `frontend/`.
- [ ] Run both demo-flag builds if auth/demo code paths changed.
- [ ] Run `git diff --check`.
- [ ] Record implementation and verification results in the frontend tracker.
- [ ] Stop and report. Do not start Task 09 without user instruction.

## Guards and assumptions

- Frontend fields are the source of truth; backend validation is mirrored, not bypassed.
- `helpingOut` intentionally becomes `student` for now.
- Confirm-password never leaves the frontend.
- Terms version starts at `"1"` in one constant.
- Registration never auto-logs in and never creates a demo session.
- Error mapping uses backend codes, not English message parsing.
- All new copy is Bosnian and English.
- Preserve unrelated worktree changes.
- Do not commit or push.

## Acceptance criteria

- Signup submits the exact backend payload and handles all three email-delivery outcomes.
- Local validation mirrors backend rules.
- Server field/conflict/service errors are accessible and bilingual.
- Login distinguishes invalid, pending, suspended, validation, and service failures.
- Focused tests and required frontend checks pass or unrun checks are explicitly reported.
