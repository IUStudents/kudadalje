# Task 04 — Database Terms Acceptance and Email-Verification Tokens

Status: Complete. Task 04 implemented and verified; no database migration was applied.

Depends on: Task 03 in the required sequence; technically independent of dashboard content.
Blocks: Tasks 06 and 07.
Checkpoint: Stop after this task and report before starting Task 05.

## Objective

Add the only database storage required by the full plan:

- Terms acceptance timestamp and version on `User`.
- Email-verification token records storing only token hashes.

The migration must be additive and safe for existing users and active sessions.

## Required schema

### User additions

Add nullable fields equivalent to:

```prisma
termsAcceptedAt DateTime? @map("terms_accepted_at")
termsVersion    String?   @map("terms_version")
```

Rules:

- Existing users remain `null` for both fields.
- Do not backfill fabricated consent.
- New registrations in Task 06 must populate both fields.
- No other user columns are added in this task.

### EmailVerificationToken model

Add a model equivalent to:

```prisma
model EmailVerificationToken {
  id            String    @id @default(dbgenerated("uuidv7()")) @db.Uuid
  userId        String    @map("user_id") @db.Uuid
  tokenHash     String    @unique @map("token_hash")
  expiresAt     DateTime  @map("expires_at")
  consumedAt    DateTime? @map("consumed_at")
  invalidatedAt DateTime? @map("invalidated_at")
  createdAt     DateTime  @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, createdAt], map: "email_verification_tokens_user_created_idx")
  @@index([expiresAt], map: "email_verification_tokens_expires_idx")
  @@map("email_verification_tokens")
}
```

Add the reverse relation on `User`.

Token rules implemented by later tasks:

- Raw token: 32 cryptographically random bytes, base64url encoded.
- Stored value: SHA-256 hex hash only.
- Expiry: 24 hours after issuance.
- Single use: successful verification sets `consumedAt`.
- Resend: earlier unconsumed tokens are invalidated by setting `invalidatedAt`.
- Raw tokens are never stored, logged, returned in API responses, or placed in seed data.

## Read before editing

- Repository `AGENTS.md`, `backend/ai/AGENTS.md`, backend blueprint, and current backend tracker.
- `backend/prisma/schema.prisma`, especially `User`, `UserCredential`, and `LoginEvent`.
- Existing migration naming and SQL conventions under `backend/prisma/migrations/`.
- Seed files only to confirm no seed change is required.
- Generated Prisma client location and generation command.

## Allowed change area

- `backend/prisma/schema.prisma`
- One new additive migration directory/SQL file.
- Generated Prisma client if it is repository-tracked and generation is authorized.
- Backend tests that assert schema/migration shape.
- Backend tracker/documentation.

Do not implement registration, mail sending, verification endpoints, or frontend changes in this task.

## Subtasks

### 4.1 Record the baseline

- [x] Inspect `git status`, preserve unrelated changes, and append a Task 04 start entry to the backend tracker.
- [x] Confirm the latest existing migration name/date so the new migration sorts after it.
- [x] Confirm current `User` has no terms fields and no verification-token relation.
- [x] Confirm existing seed users can remain valid with null terms fields.
- [x] Do not inspect or print database credentials.

### 4.2 Update the Prisma schema

- [x] Add nullable `termsAcceptedAt` and `termsVersion` to `User` with snake-case column mappings.
- [x] Add `EmailVerificationToken` with the exact fields and relations above.
- [x] Add the reverse `emailVerificationTokens` relation to `User`.
- [x] Ensure token hash is unique.
- [x] Ensure deleting a user cascades to verification tokens.
- [x] Ensure indexes support token lookup by hash, latest-token lookup by user, and expiry cleanup/reporting.
- [x] Do not alter existing user status, email-verified, credential, quiz, forum, or bookmark fields.

### 4.3 Create the additive migration

- [x] Create one migration whose name clearly describes terms acceptance and email-verification tokens.
- [x] Add nullable `terms_accepted_at` and `terms_version` columns to `users`.
- [x] Create `email_verification_tokens` with UUID primary key, user foreign key, unique token hash, expiry, consumption, invalidation, and creation columns.
- [x] Add cascade delete from users to tokens.
- [x] Add the user/created and expiry indexes.
- [x] Do not backfill terms fields.
- [x] Do not insert sample tokens.
- [x] Do not drop, rename, or rewrite existing tables/columns.
- [x] Do not run `prisma migrate reset`.
- [x] Do not apply the migration to staging or production.
- [x] Apply it to a local/disposable database only if the user explicitly authorizes database execution. No database execution was authorized or performed.

### 4.4 Regenerate and verify types

- [x] Run Prisma generation only if authorized by the execution instruction and backend guidance.
- [x] Confirm generated types expose the new user fields and token model.
- [x] Confirm no unrelated generated files change unexpectedly; generated client is untracked and regeneration introduced no tracked generated-file changes.
- [x] Run authorized backend typecheck/build if generated types or schema references require it. Both passed.

### 4.5 Add focused verification

- [x] Static test or review proves the migration is additive only.
- [x] Static test or review proves existing users can have null terms fields.
- [x] Static test or review proves token hash uniqueness and cascade delete.
- [x] If a disposable database is authorized, prove the migration applies cleanly from the previous schema. Not authorized; not run.
- [x] If a disposable database is authorized, prove a token row can be created, consumed, invalidated, and cascade-deleted with its user. Not authorized; not run.
- [x] Record clearly if database execution was not authorized or not run.

### 4.6 Document and stop

- [x] Record schema/migration files changed and verification results in the backend tracker.
- [x] Note that deployment still requires the normal migration process; this task does not deploy it.
- [x] Run `git diff --check`.
- [x] Stop and report. Do not start Task 05 without user instruction.

## Guards and assumptions

- Migration is additive only.
- Existing users keep null terms acceptance.
- Only token hashes are stored.
- Tokens expire after 24 hours and are single-use.
- Resend invalidates earlier unconsumed tokens.
- No seed token or fabricated consent.
- No production/staging migration execution.
- No database reset.
- Preserve unrelated worktree changes.
- Do not commit or push.

## Acceptance criteria

- Prisma schema and migration agree.
- Existing data remains valid.
- Terms fields are nullable and unbackfilled.
- Verification-token storage supports hash lookup, expiry, consumption, invalidation, latest-token lookup, and cascade delete.
- Authorized checks pass or unrun database checks are explicitly reported.
