# Synthetic test data

`seed.sql` contains fictional universities, catalog records, occupations, users,
forum activity, moderation examples, bookmarks, quiz results, survey responses,
audit events, and login events. It is intended for local development and an
explicitly opted-in staging environment only. It does not belong in production.

All seeded accounts use this password:

```text
LocalDemo2026!
```

| Role                    | Username       | Email                       |
| ----------------------- | -------------- | --------------------------- |
| Student                 | `demo_student` | `demo.student@example.test` |
| Alumni                  | `demo_alumni`  | `demo.alumni@example.test`  |
| Admin/moderator fixture | `demo_admin`   | `demo.admin@example.test`   |

These accounts are active so they can log in without an email-verification flow.
Treat `demo_admin` as privileged test data; never enable the fixture seed in
production or expose these credentials as production credentials.

The Compose seeder is in the `local` profile and does nothing unless
`SEED_TEST_USERS=true`. For local HTTP testing, set that variable in the local
`.env`, then run:

```sh
docker compose --profile local up --build -d
```

The one-shot seed exits with status 0 after applying the fixtures. Do not add
Compose's `--wait` flag to this command: Compose treats a successfully completed
one-shot container as not-running while waiting for every service. Check backend
and frontend readiness with `docker compose --profile local ps` and
`curl http://localhost:8080/health`. This profile starts Postgres, Redis, migrations, the idempotent seed task, the
frontend/backend, and local Caddy at `http://localhost:8080`. The SQL uses stable
fixture IDs and `ON CONFLICT DO NOTHING`: rerunning it does not duplicate or
update existing rows. It is safe to rerun after migrations, but does not clean up
fixtures if the SQL is later changed.

For staging, manual dispatch has an explicit `seed_test_data` checkbox and the
staging server `.env` must separately contain `SEED_TEST_USERS=true`. Production
has no seed dispatch option; its workflow rejects that flag and never invokes the
seed service. Keep all seeded data synthetic.
