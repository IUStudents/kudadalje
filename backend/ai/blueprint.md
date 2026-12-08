# KudaDalje.info — backend MVP blueprint

This checkout contains the backend area guide and blueprint. The Fastify service, database schema, ERD and shared TypeScript contracts are pending. The [frontend blueprint](../../frontend/ai/blueprint.md) records current routes and the product roadmap.

## Planned catalog and services

Serve catalog data for UNSA, IUS, SSST and IBU through Fastify under `/api/v1`, backed by PostgreSQL. University detail requests should resolve a university by its slug and return the corresponding faculties and programs. Each university owns its forum threads. Show the author’s display name and role on questions and replies, with one list of replies per thread.

Support program comparison, saved quiz results and anonymous survey feedback. The planned Q&A service uses catalog entries to answer questions in the chosen language and link to relevant pages. Keep model credentials on the backend and chat history in the open session only.

## Planned authentication and access control

Fastify hashes passwords with Argon2 or bcrypt. Use `@fastify/session` for user login session tracking. Enable `Secure` over HTTPS. Under `/api/v1/auth`:

| Endpoint | Behaviour |
| --- | --- |
| `POST /register` | Create the user and empty profile together, then set the session cookie. Accept only the four public roles. |
| `POST /login` | Verify credentials and set the session. |
| `POST /logout` | Clear the session from backend. |
| `GET /me` | Return the signed-in user, role, profile and saved quiz state. |

| Role | Access |
| --- | --- |
| Guest | Browse, compare, take the quiz, submit anonymous feedback and read forums. |
| High school student | Save quiz results, bookmark programs and post questions. |
| University student, alumni, EIF (expert in field) | Same member features, plus answer questions. Roles are self-declared until the team chooses a verification method. |
| Admin | Manage catalog entries, add new universities, programs and features, moderate university forums and review survey summaries. |
| Super Admin | Assign/Delete admin access internally. |

Enforce permissions on the server for every forum write and restrict private dashboard data to its owner. Only admins/super admin can moderate. Verification and document uploads are deferred.

**Cookies.** Remember display and language choices locally. If optional cookies are introduced, let users accept, decline and change that choice before those cookies are set.
