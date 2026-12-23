## 3. Phase One: Data Model And Persistence Foundation

### Phase Scope And Resolved Decisions

This phase makes the existing Prisma schema represent every approved settings value without exposing secrets. Profile text (`bio` and `job`) remains one submitted-language string. Email changes require a pending-email field and hashed, expiring verification tokens. Account deletion is hard deletion, so relation behavior and migration rollback concerns must be reviewed before adding lifecycle fields or changing constraints. Two-factor authentication remains a disabled preview and does not receive a backend model in this delivery.

Session persistence must support revoking every active session, including the current session, when the user chooses “log out everywhere.” Keep `avatarUrl` as the API field; the preferred storage is a cacheable public asset, with public object storage/CDN preferred if the deployment cannot safely write to the frontend `public` directory. Export is a user-owned CSV read concern, not a reason to expose additional credential or cross-user fields in the schema.

### Task 2: Align Prisma Models With Settings Requirements

1. Review `User` fields against the exact profile form names.
2. Map `first` to `firstName` and `last` to `lastName`.
3. Map `bio` to `User.bio` as one submitted string unless the translation decision changes.
4. Map `job` to `User.job` and `workplace` to `User.employer`.
5. Map `prefix` to `User.namePrefix`.
6. Map `title` to `User.professionalTitle`.
7. Map `photo` to `User.avatarUrl`.
8. Map `language` to `User.locale` using the existing `Locale` relation.
9. Map `zone` to `User.timeZone`.
10. Keep username and role read-only in the settings API.
11. Keep display name server-controlled and recompute it from the accepted name fields.
12. Decide the display-name formatting rule once and reuse it in repository and public-profile responses.
13. Use `UserProfileVisibility` for Account visibility rather than adding a second visibility column.
14. Use `UserProfileLink` rows for the links editor.
15. Include `UserProfileLinkService` validation so inactive or unknown service keys cannot be stored.
16. Preserve link positions as stable small integers starting at zero or one, then document the convention.
17. Ensure the composite key `(userId, position)` remains the source of ordering.
18. Use `UserNotificationSettings` for all notification controls currently rendered.
19. Confirm that the notification category list matches the Prisma columns exactly: logins, updates, marketing, mentions, and universities.
20. Add a unique or check constraint for valid five-character time values if the existing migration does not already enforce it.
21. Validate time ordering at the API layer because quiet hours may intentionally cross midnight.
22. Do not add a new timezone column because `User.timeZone` already exists.
23. Add a pending-email column if the confirmed email-change flow needs to preserve the old email.
24. Add an email-change token model with a hashed token, expiry, consumed timestamp, and invalidation timestamp if required.
25. Never store a raw email-change token in the database.
26. Add a user-session model if the current authentication implementation does not already persist sessions elsewhere.
27. Recommended session fields are hashed session ID, user ID, created time, last-seen time, expiry time, revoked time, IP, user agent, browser, OS, device type, country, and city.
28. Add an index on `(userId, revokedAt, lastSeenAt)` for the Security tab query.
29. Add a two-factor model only if two-factor is included in the first implementation.
30. Recommended two-factor fields are user ID, encrypted secret, enabled time, confirmed time, and disabled time.
31. Store recovery codes as individually hashed rows with consumed timestamps rather than a plaintext array.
32. Do not expose encrypted secrets or recovery-code hashes in any settings response.
33. Reuse `LoginEvent` for the recent history list and filter it to successful login events unless product requirements say otherwise.
34. Add `deletedAt` only if the team needs a separate deletion lifecycle from `isDeactivated`.
35. Otherwise use the existing `status`, `isDeactivated`, and `deactivatedDate` fields for the first soft-delete implementation.
36. Write a Prisma migration for every new field or model; do not modify generated client output manually.
37. Add migration indexes for owner-scoped reads before implementing repository methods.
38. Add seed or registration defaults for notification settings if the product wants every user to have an explicit row.
39. Ensure migrations preserve existing accounts and do not make new non-null fields impossible for old rows.
40. Regenerate Prisma client after migration and inspect generated types before writing repository code.
41. Record the final schema decision in the plan's open-decision section and in the backend tracker.
42. Deliverable: a migration plan listing each new column, table, index, default, and rollback concern.
43. Deliverable: a final mapping from every UI field to an existing or newly added database field.
44. Deliverable: migration-safe defaults for existing users and notification rows.
45. Deliverable: generated Prisma types that expose the intended relations and nullable states.
46. Deliverable: an owner-scoped index plan for settings reads and security session lookups.
47. Deliverable: a data-retention note for login events, sessions, tokens, and deleted accounts.
48. Deliverable: migration review notes for restrictive and nullable user relations.
49. Exit condition: the database can represent every approved setting without storing secrets in user-facing rows.

### Phase One Implementation Record

- Existing profile, visibility, profile-link, notification, locale, timezone, and login-history fields are reused as-is. `bio` and `job` remain single submitted-language strings.
- `User.pendingEmail` preserves the current verified email until the requested address is verified. `EmailChangeToken` stores the target email and only a token hash, with expiry, consumed, invalidated, owner, and owner-scoped lookup fields.
- Authentication sessions remain Redis-backed because `SessionStore` already persists active sessions and supports revoking all sessions for a user. No duplicate PostgreSQL session model was added.
- Notification quiet-hour `from` and `until` values now have database checks for valid 24-hour `HH:MM` strings. Ordering and cross-midnight behavior remain API-layer concerns.
- No deletion lifecycle column or relation policy was changed. Hard deletion remains a later review item because existing `Restrict` and nullable `NoAction` user relations require an explicit retention policy before enabling the settings action.
- Migration rollback requires dropping the email-change token table, its indexes and foreign key, the pending-email index and constraint, and the notification-time constraints. Existing accounts remain valid because the new user column is nullable and all new token rows are optional.

