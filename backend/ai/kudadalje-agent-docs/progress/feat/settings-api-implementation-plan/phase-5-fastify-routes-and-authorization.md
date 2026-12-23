## 7. Phase Five: Fastify Routes And Authorization

### Phase Scope And Resolved Decisions

All settings routes stay under `/api/users`, require authentication, and derive ownership only from `req.principal.userId`. Add explicit tab GET/PATCH routes, action routes for password, session revocation, hard deletion, and export, and email verification under the existing auth ownership where token delivery belongs there. Do not add two-factor routes or a meaningless Security PATCH; Security reports an unavailable two-factor state instead.

The revoke-all route must revoke the current session as well as all other active sessions, then use the logout cookie-clearing behavior. The export route returns one CSV for the authenticated user's permitted data. The frontend's lazy `tab=...` URL and cache policy do not change API ownership or authorization.

### Task 6: Expose Tab GET/PATCH Routes And Security Actions

1. Keep every route in `../../../../../src/modules/users/users.routes.ts` under `app.requireAuth`.
2. Use `req.principal.userId` as the only owner identifier.
3. Add `GET /me/settings` for the aggregate settings payload if the product decision approves it.
4. Add `GET /me/settings/profile` returning only the profile settings response.
5. Add `PATCH /me/settings/profile` accepting only the profile patch contract.
6. Add `GET /me/settings/account` returning only account settings data.
7. Add `PATCH /me/settings/account` accepting visibility and any approved email request fields.
8. Add `GET /me/settings/security` returning sanitized sessions, login history, and two-factor metadata.
9. Do not add a generic Security PATCH unless a confirmed persisted security preference exists.
10. Add `GET /me/settings/notifications` returning notification defaults or stored values.
11. Add `PATCH /me/settings/notifications` accepting only notification fields.
12. Return the full normalized tab after every PATCH.
13. Keep route handlers thin: authenticate, instantiate service, call a method, return the result.
14. Put validation in Zod schemas and business rules in the service or repository boundary already used by the module.
15. Add `POST /me/settings/security/sessions/:sessionId/revoke` for one non-current session.
16. Add `POST /me/settings/security/sessions/revoke-all` for all other sessions.
17. Add a password-change action route under the settings namespace using a dedicated body contract.
18. Add email verification routes under the existing auth ownership if token delivery and verification already belong there.
19. Add two-factor setup and confirmation routes only if two-factor is approved for this release.
20. Add `POST /me/settings/account/deactivate` as a confirmed action rather than allowing it in a normal PATCH body.
21. Add `DELETE /me/settings/account` only if the confirmed policy is hard deletion; otherwise use a soft-delete action route.
22. Add `GET /me/settings/export` or `GET /me/export` for server-generated owner data if export is included.
23. Use response schemas for all new endpoints, including action acknowledgements.
24. Return 401 for missing authentication before any user lookup.
25. Return 404 or the existing safe account error for a principal whose user no longer exists.
26. Return 409 for email conflicts or optimistic concurrency conflicts where appropriate.
27. Return 422 for body validation failures through the existing Fastify Zod integration.
28. Avoid returning raw Prisma errors, password verification details, token state, or account-enumeration signals.
29. Add route tests for each endpoint with guest, owner, and second-user cases.
30. Add tests for malformed payloads and forbidden fields such as `id`, `role`, `username`, and `passwordHash`.
31. Add tests proving PATCH with one field leaves all other fields unchanged.
32. Add tests proving an empty links array clears links atomically.
33. Add tests proving notification PATCH creates a row when missing.
34. Add tests proving session action routes cannot revoke another user's session by guessing its public ID.
35. Ensure current-session behavior is explicit and consistent with auth logout.
36. Update API documentation or generated route metadata with request and response examples.
37. Keep existing `GET /me` and `PATCH /me` compatibility unless the frontend migration intentionally replaces them.
38. If existing `PATCH /me` overlaps with profile settings, either delegate to the same service method or clearly limit each contract.
39. Record route names and deprecation decisions in the backend tracker.
40. Do not run backend checks automatically under the backend guide unless the implementation task explicitly requests them.
41. Keep handler status codes consistent across tab PATCH routes.
42. Ensure action routes return enough information for the frontend to update or invalidate its cache.
43. Ensure route schemas reject unknown fields if the project's Zod configuration supports strict objects.
44. Ensure all security action routes require authentication before parsing sensitive business state.
45. Add request identifiers to audit metadata where the application already provides them.
46. Document which routes clear cookies, which revoke sessions, and which only update database state.
47. Confirm route registration order does not let dynamic session IDs collide with static action paths.
48. Deliverable: users.routes.ts exposes the approved settings surface with consistent auth and errors.
49. Exit condition: the API can be exercised end-to-end without direct repository access from the frontend.

### Implementation Notes

- `../../../../../src/modules/users/users.routes.ts` now exposes `GET /me/settings`, explicit profile/account/security/notifications GET and PATCH routes, password change, revoke-one, revoke-all, deactivation, hard deletion, and CSV export under `/api/users`.
- Every settings route uses `app.requireAuth` and passes only `req.principal.userId` to `UsersService`. The dynamic revoke-one route is registered after the static revoke-all route and rejects the current session; revoke-all, deactivation, and deletion clear both authentication cookies after revoking or removing the owner state.
- `POST /api/auth/verify-email-change` remains public because the token is the ownership proof. Email-change token delivery is orchestrated outside the Prisma transaction and raw tokens are never included in an HTTP response.
- `GET /me/settings/export` returns a bounded `text/csv` response generated from the repository's owner-only export record. Credentials, token hashes, raw session identifiers, and moderation internals are not selected.
- Existing `GET/PATCH /api/users/me` routes remain registered for compatibility. New route schemas provide Fastify metadata and response serialization; validation errors continue to use the repository's existing Zod problem response convention.

