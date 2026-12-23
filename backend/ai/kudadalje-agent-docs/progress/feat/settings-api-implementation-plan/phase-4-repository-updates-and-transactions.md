## 6. Phase Four: Repository Updates And Transactions

### Phase Scope And Resolved Decisions

Writes implement the approved policies atomically: email changes create a new verification flow and do not replace the current email before verification; hard deletion is transactional and must account for all user relations; two-factor actions are excluded; and revoke-all invalidates every active session, including the current one, with cookie clearing handled by logout. Profile links remain a deliberate full-array replacement inside one transaction.

Export is a server-generated CSV of the authenticated user's permitted database data. It must exclude credentials, token/session secrets, moderation internals, and every other user's records. Avatar persistence must retain only the approved public `avatarUrl` reference and must not turn the frontend public directory into an unbounded database payload.

### Task 5: Implement Partial PATCH Writes And Settings Actions

1. Add one repository update method per tab, plus explicit action methods for password, sessions, email verification, and account lifecycle.
2. Build Prisma `data` objects conditionally from defined body fields.
3. Never pass an unvalidated request body directly to Prisma.
4. Use `updateMany` with `where: { id: userId }` when an ownership check and affected-row check are useful.
5. Use `update` when the user must exist and Prisma error mapping is already standardized.
6. Profile update should trim names and text fields before persistence.
7. Profile update should recompute `displayName` from the normalized name fields.
8. Profile update should map empty optional values to null consistently.
9. Profile update should update locale and time zone only when supplied.
10. Profile update should replace profile links only when `links` is supplied.
11. Replace links inside one transaction so a failure cannot leave a partial list.
12. Validate every link service key against active `UserProfileLinkService` rows before deleting existing links.
13. Enforce the maximum of three links in the contract and repository guard.
14. Enforce unique positions and normalize positions server-side rather than trusting client indexes.
15. Account PATCH should update visibility independently of email changes.
16. Account email changes should use a dedicated transactional method if verification is required.
17. Email change should check uniqueness without disclosing whether an account belongs to another user.
18. Email change should invalidate older pending email tokens for the same owner.
19. Email change should create a hashed, expiring token and trigger delivery through the existing mail boundary.
20. Only verification should replace `User.email` and set `emailVerified` according to policy.
21. Password changes must verify the current hash before replacing it.
22. Password changes must hash the new password with the project's approved password algorithm.
23. Password changes should revoke other sessions by default or according to an explicit safe policy.
24. Notification PATCH should use `upsert` keyed by `userId` so first save and later saves share one path.
25. Notification PATCH should preserve omitted values and update only supplied booleans or times.
26. Notification PATCH should keep dependent category flags stored even when global notifications are disabled.
27. Quiet-hour validation should reject equal times only when quiet hours are enabled, matching the current UI rule.
28. Session revoke-one should verify both `sessionId` ownership and non-revoked state.
29. Session revoke-all should revoke every other active session and optionally retain the current one.
30. Current-session logout should continue through the auth logout route so cookies are cleared correctly.
31. Account deactivation should set deactivation fields, revoke sessions, and prevent future authenticated access.
32. Account deletion should follow the confirmed soft-delete or hard-delete policy and be transactionally auditable.
33. Export should read all owner-only data in a bounded transaction or dedicated export query.
34. Export must exclude credential hashes, session secrets, token hashes, and internal moderation data.
35. Add audit log entries for email change request, password change, session revocation, deactivation, deletion, and two-factor changes.
36. Audit entries must record the authenticated actor and affected user without storing secrets.
37. Return the normalized updated tab from each PATCH repository/service flow.
38. Handle concurrent writes with `updatedAt` or an explicit version precondition if the product needs conflict detection.
39. Add transaction tests for link replacement, notification upsert, session revocation, and account lifecycle.
40. Add negative tests proving a user cannot update another user's profile, links, notifications, sessions, or lifecycle state.
41. Ensure all Prisma errors are converted through the existing application error mapping before they reach Fastify.
42. Keep each transaction as small as possible and avoid network calls inside Prisma transactions.
43. Make email delivery, audit logging, and session revocation ordering explicit for every action.
44. Define what the client receives when a write succeeds but a notification or email side effect is delayed.
45. Ensure retries do not duplicate links, tokens, audit entries, or account lifecycle transitions.
46. Add idempotency expectations for revoke-all, deactivate, and email-change requests.
47. Confirm all writes update only the authenticated owner and never trust client-supplied ownership fields.
48. Deliverable: repository update methods have transaction boundaries and failure behavior documented.
49. Exit condition: each approved PATCH or action is atomic, partial, owner-scoped, and safe to retry.

## Implementation Notes

- Profile writes conditionally update normalized `User` fields, recompute `displayName` when names change, and replace `UserProfileLink` rows only when `links` is supplied. Link services are checked for active status inside the same Prisma transaction before deletion and recreation.
- Account email changes retain the current `User.email`, set `pendingEmail`, invalidate older `EmailChangeToken` rows, and create one hashed 24-hour token. Verification is the only operation that replaces the active email; delivery remains outside the transaction for the service layer.
- Notification writes use `upsert` by `userId`, preserve omitted fields, and validate the merged quiet-hour values. Password writes verify and hash through the approved Argon2 helpers before updating credentials; optional session revocation retains the current hashed session identity.
- Session revocation is Redis-backed and owner-checked. Revoke-all includes the current session, while password changes use revoke-all-except when the current session identity is available. Deactivation/deletion persist the Prisma state and audit record before revoking Redis sessions.
- Hard deletion writes a non-secret audit record with the actor in metadata because the actor user row is removed in the same transaction. The bounded export read selects only owner data and excludes credentials, token hashes, session records, and moderation internals.

