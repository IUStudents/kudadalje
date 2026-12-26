2026-12-25 20:06 CET | Antigravity | Read backend guide, blueprint, mail client, auth and users services and the Prisma schema | Static review only
2026-12-25 20:06 CET | Antigravity | Refactored backend/src/lib/mail.ts into a shared `deliver` helper and added `sendEmailChangeVerification` with dedicated bs/en copy | Signup and resend copy unchanged
2026-12-25 20:06 CET | Antigravity | Wired users.routes.ts to `mail.sendEmailChangeVerification` | Email-change mails no longer say "If you did not register"
2026-12-25 20:06 CET | Antigravity | Appended an "email change mail client" suite to backend/test/unit/mail.test.ts (bs/en copy, HTML escaping, sanitized failure, disabled no-op) | An earlier edit matched eight places and was reverted with `git checkout` of that file only, then re-applied as a clean 62-line addition
2026-12-25 20:06 CET | Antigravity | Updated backend/ai/blueprint.md | Notes the frontend confirmation page and dedicated copy; live delivery pending staging
2026-12-25 20:06 CET | Antigravity | Backend tests, typecheck and build were NOT run | backend/ai/AGENTS.md forbids running them unless explicitly asked
