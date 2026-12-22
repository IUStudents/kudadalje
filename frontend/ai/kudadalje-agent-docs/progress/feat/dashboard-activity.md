# feat/dashboard-activity

2026-12-22 17:12 CET | Claude | Created the branch from staging f519a26 at the developer's request | Level with origin/staging.
2026-12-22 17:12 CET | Claude | Added a root .gitattributes that keeps LF in every checkout and converted the working copy | Biome CI went from 191 errors to 0 on Windows. No tracked content changed.
2026-12-22 17:12 CET | Claude | Connected dashboard Posts and Replies to GET /api/users/me/posts and /me/replies, with on-demand loading, pagination, error retry and session expiry | Biome CI, TypeScript, build, 49 unit tests, 17 SSR tests and 8 mocked browser tests in Chrome passed. The live database test was skipped because no local backend was running.
2026-12-22 17:14 CET | Claude | Connected dashboard Bookmarks to GET /api/users/me/bookmarks with localized names and catalog links, and removed the unused "not connected" copy | Biome CI, TypeScript, build, 50 unit tests, 17 SSR tests and 9 mocked browser tests in Chrome passed. The live database test was skipped because no local backend was running.
