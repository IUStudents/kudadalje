# KudaDalje — One-week MVP delivery plan

## 1. Technical strategy

**Continue frontend and backend development in parallel. Use Vite for daily development and Docker for real infrastructure and integration testing.**

You have already built enough frontend UI. The biggest risk now is spending the remaining week building features that still require integration afterward.

Your development environment should look like this.

```text
Browser → localhost:5173
             │
         Vite frontend
         Hot reload
             │
         /api/* proxy
             │
       Docker + Caddy
       localhost:8080
             │
       Fastify backend
          ┌──┴──┐
     PostgreSQL Redis
```

| Environment | Purpose |
|---|---|
| `localhost:5173` | Daily frontend development with instant updates |
| `localhost:8080` | Complete Docker integration testing |
| Staging | Daily deployment and release verification |

Configure Vite to proxy `/api/*` to `http://localhost:8080`. Keep existing relative API URLs and cookie-based authentication.

This eliminates frontend Docker rebuilds during ordinary development while preserving real database access.

**Stop creating new demo functionality.** Every new account-related feature should use the real API.

## 2. What actually needs finishing

After reviewing both sides of the project, the frontend is considerably further along visually than functionally.

| Feature | Frontend | Backend | Priority |
|---|---|---|---|
| Login and logout | ✅ Integrated | ✅ Working locally | Maintain |
| Authentication and header | ✅ Integrated | ✅ Working locally | Maintain |
| Registration | Form exists | Partial | 🔴 P0 |
| Email verification | Missing | Missing | 🔴 P0 |
| Dashboard | Partial integration | Available | 🔴 P0 |
| University directory | Local catalog | Partial API | 🔴 P0 |
| Program details | Local catalog | Missing complete endpoint | 🔴 P0 |
| Search | UI exists | Partial API | 🔴 P0 |
| Compare | Working locally | Partial API | 🔴 P0 |
| Bookmarks | Demo storage | Database models exist | 🔴 P0 |
| Settings | Demo storage | Partial API | 🟠 P1 |
| Quiz | Local functionality | Partial persistence | 🟠 P1 |
| Forum | Demo functionality | Several routes exist | 🟡 P2 |
| Administration | Planned | Partial infrastructure | 🔵 Later |

The existing `FrontendPriorityQueue.md` should be revised around integration. Going straight to Step 13 would be a poor use of the remaining time.

## 3. Five-day execution schedule

| Day | Frontend developer | Backend developer |
|---|---|---|
| **1** | Vite proxy, real registration form, API integration | Email provider setup, domain verification, registration and verification API |
| **2** | Verification page, resend flow, catalog integration | Finish authentication, import verified university dataset |
| **3** | Program directory, search, university and program details, comparison | Complete catalog data delivery, implement bookmark endpoints |
| **4** | Real bookmarks, dashboard saved programs, basic profile settings if time permits | Finish bookmarks, resolve integration issues, validate profile updates |
| **5** | Mobile testing, localization, error states, production build | Staging deployment, database validation, authentication and API fixes |

Both developers should integrate changes every day. Reserve the final day for stabilization.

### Day 1 is critical

Start configuring the email provider and DNS records immediately. Domain verification introduces an external dependency that could affect the deadline.

The current registration implementation has several gaps:

- The frontend registration form currently submits nothing to the API.
- The backend creates pending accounts.
- Pending accounts cannot log in.
- The verification endpoint and frontend verification page are missing.
- Registration currently restricts users to seven email domains and two public roles.

Keep the backend's two public registration roles, `user` and `student`, and remove the hardcoded domain restriction to support open registration.

## 4. Build the minimum complete product

### Authentication

Reuse the existing shared authentication provider and API client.

| Endpoint | Action |
|---|---|
| `POST /api/auth/register` | Complete integration and return a JSON confirmation |
| `POST /api/auth/verify-email` | Implement email verification |
| `POST /api/auth/resend-verification` | Implement verification resend |
| `POST /api/auth/login` | Keep existing implementation |
| `POST /api/auth/logout` | Keep existing implementation |
| `GET /api/auth/me` | Keep existing implementation |

Use expiring, single-use verification tokens, rate-limited resend requests and localized verification pages. Activate the account after successful verification and direct the user to Login.

### University and program catalog

With four universities and approximately 200 verified programs, there is no need to build a complicated search infrastructure this week.

- Import the verified dataset into PostgreSQL, keeping stable IDs and existing compatible slugs.
- Generate a public, bilingual catalog JSON export from the imported database records during the release process.
- Adapt the existing frontend catalog functions to consume that export.
- Reuse the existing university, program detail and comparison components.
- Implement client-side search and filtering across the verified catalog.
- Regenerate the export whenever published catalog information changes.

This gives the application one authoritative dataset while preserving most of the existing frontend work. Dynamic catalog APIs and an administration panel can follow after launch.

### Bookmarks and dashboard

The database already contains bookmark models. Prioritize program bookmarks first.

| Endpoint | Purpose |
|---|---|
| `GET /api/users/me/bookmarks` | Retrieve saved programs |
| `PUT /api/users/me/bookmarks/programs/:id` | Save a program |
| `DELETE /api/users/me/bookmarks/programs/:id` | Remove a saved program |

Use database program UUIDs for persistence and TanStack Query for synchronization. Restore the guest bookmark journey through Login.

Make Bookmarks the dashboard's primary activity section. Hide unfinished activity sections during the initial release.

### Settings

The backend already supports `PATCH /api/users/me` for several profile fields.

If the core features are complete by Day 4, connect supported profile fields and restore Settings in the dropdown. Defer unsupported account, notification and security controls.

### Defer until after the deadline

- Forum replies and voting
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
2. Search approximately 200 verified programs across all four universities.
3. Open a university, faculty and program.
4. Compare two programs.
5. Register with a personal email address.
6. Receive and complete email verification.
7. Log in and save a program.
8. Open My Profile and find the saved program.
9. Log out, log back in and see the same saved program.

Verify this in Bosnian and English, on mobile and desktop. Test expired sessions, invalid verification links, duplicate registration, bookmark persistence and isolation between accounts.

Run the required frontend quality checks, backend checks through the backend developer, and complete Docker and staging integration tests. Public registration remains blocked from release until real email delivery works.

**The goal for this week is a complete, usable student journey.** With two developers, a verified dataset and the existing UI, that is the most realistic route to delivering a working MVP.
