# KudaDalje — One-week MVP delivery plan

**Staging review · 25 December 2026.** The release goal is a student finding, comparing and saving a program, then seeing it again after logging back in. This review covers the checkout. The final section lists the evidence needed for release.

## 1. Technical strategy

Use the [local Docker site](Dashboard.md#current-sign-in-and-dashboard) at `http://localhost:8080` for same-origin API and cookie checks. Vite supports standalone frontend development. The proposed `/api` proxy is absent from [Vite configuration](../vite.config.ts). Verify the full flow on staging before release.

## 2. What actually needs finishing

| Student task | Implemented | Remaining work |
| --- | --- | --- |
| Register, verify and sign in | Registration with a verification dialog, verification page with success confirmation, resend, login, session checks and logout | Confirm live email delivery, expired links and session handling on staging |
| Review My profile | Profile, paginated Posts, Replies and Bookmarks, saved quiz summaries and URL-selected tabs | Complete [dashboard acceptance checks](DashboardTabPlan.md) |
| Manage settings | Profile, Account, Security and Notifications use the API, including password changes, session controls and CSV export | Add live email-change delivery verification on staging (the confirmation page at `/settings/account/verify-email` is implemented). Two-factor authentication is unavailable. |
| Find a program | Four local university pages, program details, search inputs and draft SQL imports | Verify data and visibility, connect the program directory and implement [bilingual search](../../backend/ai/kudadalje-agent-docs/progress/feat/catalog-search-plan/catalog-search-plan.md) |
| Compare programs | Two local selections with responsive results | Connect reviewed catalog data and reconcile the comparison contract |
| Save a program | Catalog buttons use demo state. Dashboard reads API bookmarks. | Add authenticated save and remove operations, then verify persistence and account isolation |
| Take the quiz | Browser scoring, sharing and exports | Replace sample matches and connect result saving |
| Participate in a forum | Authenticated questions, nested replies, [voting](ForumVoting.md), profiles and dashboard actions | Confirm published university coverage and verify on staging. |

Campus maps still need verified sites. Survey submission, Q&A and staff tools remain open. See the [feature queue](FrontendPriorityQueue.md) for the original task breakdown.

## 3. Five-day execution schedule

This is the original allocation of work. Use section 2 for current status.

| Day | Frontend developer | Backend developer |
|---|---|---|
| **1** | Vite proxy, real registration form, API integration | Email provider setup, domain verification, registration and verification API |
| **2** | Verification page, resend flow, catalog integration | Finish authentication, import verified university dataset |
| **3** | Program directory, search, university and program details, comparison | Complete catalog data delivery, implement bookmark endpoints |
| **4** | Real bookmarks, dashboard saved programs, basic profile settings if time permits | Finish bookmarks, resolve integration issues, validate profile updates |
| **5** | Mobile testing, localization, error states, production build | Staging deployment, database validation, authentication and API fixes |

Both developers should integrate changes every day. Reserve the final day for stabilization.

## 4. Build the minimum complete product

### Authentication

The [authentication guide](UniversalAuthentication.md) covers the integrated flows. Registration accepts `user` and `student` and creates no session. Verify real mail delivery and the resend flow with email verification enabled. Check that successful verification leads to Login.

### University and program catalog

The [draft SQL files](../../backend/prisma/catalog/README.md) contain 232 programs and 707 offerings for 2026/27. Review content, verify imports and enforce published status in public queries. Preserve compatible slugs and stable links. The frontend currently reads local data. The [search plan](../../backend/ai/kudadalje-agent-docs/progress/feat/catalog-search-plan/catalog-search-plan.md) specifies API autocomplete for the hero and desktop header.

### Bookmarks and dashboard

`GET /api/users/me/bookmarks` already serves the dashboard. The proposed `PUT` and `DELETE` operations at `/api/users/me/bookmarks/programs/:id` remain unimplemented. Connect the catalog controls to authenticated writes, reconcile program IDs, refresh the owner’s query and restore the guest’s intended action after login. The dashboard currently opens Posts by default.

### Settings

The [settings tabs](Dashboard.md#current-sign-in-and-dashboard) use dedicated API endpoints. Email-change links open the public [confirmation page](../src/components/settings/VerifyEmailChangePage.tsx); verify live delivery on staging. Confirm password, session and account operations with test accounts before release.

### Defer until after the deadline

- Advanced forum moderation
- Administration dashboard
- Google Maps enhancements
- Quiz persistence and additional export features
- Advanced account settings
- Additional visual redesigns

Preserve existing work, but hide unfinished or fictional functionality from the release.

## 5. Release acceptance criteria

The application is ready when a new student can complete this entire journey on staging.

1. Visit KudaDalje.
2. Search reviewed, published programs across all four universities.
3. Open a university, faculty and program.
4. Compare two programs.
5. Register with a personal email address.
6. Receive and complete email verification.
7. Log in and save a program.
8. Open My Profile and find the saved program.
9. Log out, log back in and see the same saved program.

Verify this in Bosnian and English, on mobile and desktop. Test expired sessions, invalid verification links, duplicate registration, bookmark persistence and isolation between accounts.

Run the required frontend quality checks, backend checks through the backend developer, and complete Docker and staging integration tests. Public registration remains blocked from release until real email delivery works.
