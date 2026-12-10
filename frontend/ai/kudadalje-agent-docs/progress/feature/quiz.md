# feature/quiz

2026-12-07 11:05 CET | Claude (agent) | Agreed quiz concept with developer: 24 Likert items (1–5, 4 per RIASEC type) from the public-domain IIP RIASEC Markers, a few adapted for BiH; 4 practical questions (subjects boost, type/language/budget filter); top 3 programs with % and reason; browser-only | Plan approved
2026-12-07 11:12 CET | Claude (agent) | Selected items by item-rest correlation on the openpsychometrics RIASEC dataset (135,764 responses) | 24 items chosen, documented in frontend/ai/quiz.md
2026-12-07 11:15 CET | Claude (agent) | Added content/quiz/questions.json, content/quiz/programs.sample.json (placeholder, 14 programs) and quiz.* strings in content/i18n/en.json and bs.json | Done; i18n diff is additions only
2026-12-07 11:18 CET | Claude (agent) | Added src/lib/quiz/ (types, scoring, content loader with validation, format, sessionStorage state) and src/components/quiz/; replaced the /quiz placeholder route with QuizPage | Done
2026-12-07 11:19 CET | Claude (agent) | Ran `npm ci` in repo root and frontend/ (dependencies were not installed). A mistaken `npx biome` first fetched the unrelated npm package `biome@0.3.3` into the npx cache; it made no repo changes (git status checked) | Installed from lockfiles; lockfiles unchanged
2026-12-07 11:20 CET | Claude (agent) | Scoring check with 5 test personas; switched match from weighted mean to cosine similarity (a pure-I person scored only 50% on I-first programs); second profile type now shown only if it scores 40 or more | Results as in frontend/ai/quiz.md
2026-12-07 11:22 CET | Claude (agent) | `npm run check` (tsr generate + tsc --noEmit) | Passed
2026-12-07 11:22 CET | Claude (agent) | `npm run build` | Passed (quiz chunk 19.9 kB, 6.4 kB gzip)
2026-12-07 11:22 CET | Claude (agent) | `biome check` on changed files | Passed. Full `biome check .` reports format errors in 18 untouched files (probably CRLF from core.autocrlf=true); not touched
2026-12-07 11:24 CET | Claude (agent) | Wrote frontend/ai/quiz.md (concept, source, item selection, scoring, open points) | Done. Not yet tested in a browser
2026-12-07 11:31 CET | Claude (agent) | Started dev server (npm run dev, port 5173) and opened /quiz in the default browser | Server ready, /quiz returns 200; no errors in server log
2026-12-07 11:38 CET | Claude (agent) | Answered: quiz can use real program data from PostgreSQL via backend Catalog API (GET /programs) + TanStack Query; scoring stays in browser; backend needs a riasec column per program | Recorded as next step in plan; no code changes
2026-12-07 11:42 CET | Claude (agent) | Asked to push to staging; declined per AGENTS.md (agents never commit/push) and gave the developer the commands instead | No git actions taken
