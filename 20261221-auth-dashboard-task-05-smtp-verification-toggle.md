# Task 05 — SMTP Configuration and Email-Verification Toggle

Status: Completed on 2026-12-21. Task 05 implementation and verification completed; Task 06 has not been started.

Depends on: Task 04 in the required sequence.
Blocks: Tasks 06 and 07.
Checkpoint: Stop after this task and report before starting Task 06.

## Objective

Add generic SMTP configuration, placeholder environment values, deployment passthrough, startup validation, and a small mail module for verification email. Add an explicit toggle so localhost can register without email verification while staging/production can enable and test a real SMTP provider.

## Locked environment variables

Use exactly these names:

```dotenv
EMAIL_VERIFICATION_ENABLED=false
APP_PUBLIC_URL=http://localhost:8080
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=replace-me
SMTP_PASS=replace-me
SMTP_FROM=no-reply@example.com
```

Rules:

- Local default: `EMAIL_VERIFICATION_ENABLED=false`.
- Staging and production set `EMAIL_VERIFICATION_ENABLED=true` through deployment environment configuration.
- Real SMTP credentials are supplied only through local `.env` or deployment secrets; never commit them.
- Placeholder values above are examples for the developer to replace.
- When verification is disabled, placeholder SMTP values are allowed and no mail is sent.
- When verification is enabled, missing or placeholder SMTP/public-URL values cause clear startup failure.
- In production, `APP_PUBLIC_URL` must use HTTPS when verification is enabled.
- Outside production, HTTP localhost is allowed for local SMTP-catcher testing.

## Read before editing

- Repository `AGENTS.md`, `backend/ai/AGENTS.md`, backend blueprint, and current backend tracker.
- Backend environment loader/config module.
- `backend/package.json`
- `backend/.env.example` if present.
- Root `docker-compose.yml`
- Deployment workflows and environment documentation.
- Existing logging/redaction configuration.
- Auth locale values (`bs`, `en`) for mail copy.

Do not print the contents of a real `.env` file. Inspect only variable names or use a script that reports presence without values.

## Allowed change area

- Backend environment/config parsing and validation.
- Backend mail module and its tests.
- Backend package dependency for generic SMTP, preferably `nodemailer`.
- `backend/.env.example`
- Local backend `.env` only to append missing keys without overwriting existing values, if that file is the project's local env location.
- Docker Compose environment passthrough.
- Deployment workflow/env documentation only where passthrough is missing.
- Backend tracker/documentation.

Do not implement registration or verification endpoints in this task.

## Subtasks

### 5.1 Record the baseline

- [x] Inspect `git status`, preserve unrelated changes, and append a Task 05 start entry to the backend tracker.
- [x] Identify the backend environment loader and current required-variable behavior.
- [x] Identify where backend environment variables are passed in Docker Compose and deployment.
- [x] Check which locked variable names already exist without printing secret values.
- [x] Confirm there is no existing mail module or provider SDK to reuse.

### 5.2 Parse and validate configuration

- [x] Parse `EMAIL_VERIFICATION_ENABLED` as a strict boolean accepting only `true` or `false`; default to `false` only where local/default configuration explicitly allows it.
- [x] Parse `SMTP_PORT` as an integer in the valid TCP port range.
- [x] Parse `SMTP_SECURE` as a strict boolean.
- [x] Validate `APP_PUBLIC_URL` as an absolute URL without embedded credentials.
- [x] Validate `SMTP_FROM` as an email address or a safe display-name/address format supported by the mail library.
- [x] When verification is enabled, require non-empty `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, and `APP_PUBLIC_URL`.
- [x] When verification is enabled, reject placeholder values containing markers such as `example.com`, `replace-me`, `changeme`, or `placeholder` in required SMTP fields.
- [x] When verification is enabled in production, require `APP_PUBLIC_URL` to use HTTPS.
- [x] When verification is disabled, allow placeholder SMTP values and do not construct or contact an SMTP transport during startup.
- [x] Error messages must name the invalid/missing variable but never print its secret value.
- [x] Do not perform a live SMTP connection check during startup; configuration validity is checked at startup and send failures are handled by registration/resend flows.

### 5.3 Add placeholder environment documentation

- [x] Add the locked variables and placeholder values to `backend/.env.example`.
- [x] Add comments explaining local disabled mode and staging/production enabled mode.
- [x] Append missing locked keys to the local backend `.env` only if that is the established local env file.
- [x] Never overwrite an existing local value.
- [x] Never print local `.env` values in logs, tracker, tests, or final report.
- [x] Confirm `.env` remains ignored by Git; if it is not ignored, stop and report before writing secrets or placeholders there.

### 5.4 Wire Docker and deployment passthrough

- [x] Pass all locked variables through Docker Compose to the backend service.
- [x] Use local-safe defaults equivalent to verification disabled and placeholder SMTP values.
- [x] Inspect staging/production deployment configuration.
- [x] Ensure staging/production can set `EMAIL_VERIFICATION_ENABLED=true`, `APP_PUBLIC_URL`, and SMTP secrets through deployment environment/secrets.
- [x] Do not hardcode real SMTP credentials in Compose, workflows, Caddy files, or documentation.
- [x] Document exactly which deployment variables the developer must set before enabling verification.

### 5.5 Implement the mail module

- [x] Add a small backend mail module, for example `backend/src/lib/mail.ts`, using generic SMTP through `nodemailer`.
- [x] Expose a narrow interface such as `sendVerificationEmail({ to, locale, verificationUrl })`.
- [x] Configure connection, greeting, and socket timeouts so registration cannot hang indefinitely; use 10-second class timeouts unless existing project conventions dictate otherwise.
- [x] Send both plain-text and HTML bodies.
- [x] Provide complete Bosnian and English subject/body copy.
- [x] Escape the verification URL correctly in HTML.
- [x] State that the link expires in 24 hours and can be ignored if the recipient did not register.
- [x] Never log the verification URL, raw token, SMTP password, or full message body.
- [x] Convert transport failures into a sanitized internal error that callers can handle without exposing provider details to clients.
- [x] Make the transport injectable/mockable for tests.
- [x] Do not add a provider-specific SDK or marketing/newsletter functionality.

### 5.6 Add focused tests

- [x] Disabled mode accepts placeholder SMTP values.
- [x] Enabled mode rejects missing SMTP host/user/password/from/public URL.
- [x] Enabled mode rejects placeholder SMTP values.
- [x] Invalid boolean, port, secure flag, from address, and public URL values fail clearly.
- [x] Production enabled mode rejects non-HTTPS public URL.
- [x] Local enabled mode allows HTTP localhost public URL.
- [x] Mail module sends Bosnian copy for `bs` and English copy for `en` through a mocked transport.
- [x] Mail module includes text and HTML bodies and the supplied verification URL.
- [x] Mail failure is sanitized and does not leak credentials/token in the thrown error or logs.
- [x] Disabled mode does not construct/contact SMTP transport.

### 5.7 Verify and document

- [x] Run only authorized backend tests/typecheck/build and Compose configuration validation.
- [x] Run `git diff --check`.
- [x] Record configuration names, placeholder behavior, deployment inputs still required, and verification results in the backend tracker without secret values.
- [x] Stop and report. Do not start Task 06 without user instruction.

## Guards and assumptions

- Generic SMTP only; no vendor lock-in.
- Local verification defaults off; staging/production enable it through environment.
- Placeholder values are allowed only while verification is disabled.
- Enabled mode fails startup on missing/placeholder required config.
- No live SMTP check at startup.
- No secret values in code, docs, logs, tests, tracker, or final report.
- Mail copy is bilingual.
- Preserve unrelated worktree changes.
- Do not commit or push.

## Acceptance criteria

- All locked variables are parsed, documented, and passed through local/deployment configuration.
- Disabled mode works with placeholders and sends no mail.
- Enabled mode fails clearly on invalid/placeholder config.
- Mocked mail tests prove bilingual verification email construction and sanitized failures.
- Developer knows exactly which real values to replace in `.env` and deployment secrets.
