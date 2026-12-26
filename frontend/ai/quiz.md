# Match quiz (`/quiz`): concept and scoring

## What the user does
1. Rates 24 activities from 1 (would hate it) to 5 (would love it). There are 4 per RIASEC type, shown interleaved (R, I, A, S, E, C, R, ...).
2. Answers 4 practical questions: favourite subjects (multi-select), public or private university, language of study, and budget.
3. Gets an interest profile (e.g. "Investigator + Doer"), a RIASEC code of up to three letters, scores by type, and 3 occupations. Each occupation has a match %, a short reason and links to the study programs that lead to it.

It takes about 3 minutes. Individual answers stay in the browser. Guest progress uses `sessionStorage` (`kudadalje.quiz.v1`). Each demo account has separate progress in `kudadalje.accounts.v2`. [Share](QuizResultsExport.md) lets guests copy text and download a printable PDF or anonymous PNG. Signed-in users can also lazily save a 90-day anonymous shareable link (`POST /api/quiz/results`, viewed at `/quiz/results/:id` and `/en/quiz/results/:id` via `GET /api/quiz/results/:id`) and use native device sharing. Saved links appear on the [dashboard](Dashboard.md#current-sign-in-and-dashboard) Results tab via `GET /api/users/me`.

## Item source
- **IIP RIASEC Markers**: Liao, H.-Y., Armstrong, P. I., & Rounds, J. (2008), *Journal of Vocational Behavior* 73(1), 159–183, doi:10.1016/j.jvb.2007.12.002. The set has 48 items, 8 per type, and is in the **public domain**: it may be copied, edited, translated and used for any purpose.
- Item texts come from the codebook of the openpsychometrics.org dataset `RIASEC_data12Dec2018.zip`.
- The O*NET Interest Profiler is **not used**. Its license requires a validation study for translated or partial versions.

### How the 24 items were chosen
For each type, I computed the corrected item-rest correlation on 135,764 complete responses (first 30,000 used for the correlations). I took the strongest items, then swapped a few for variety and relevance to BiH (`adapted: true` in `content/quiz/questions.json`):

| Type | Items (source id, r) |
|---|---|
| R | R6 .70, R7 .69, R8 .69, R4 .63 |
| I | I5 .78, I4 .60, adapted "chemistry/physics experiments", adapted "analyse data" (the original I items are mostly biology) |
| A | A4 .70, A2 .69, A5 .64, A3 .54 (adapted: "or websites") |
| S | S5 .71, S7 .67, S8 .63, S1 .53 |
| E | E6 .69, E3 .63, E5 .54, adapted "start your own business" |
| C | C3 .76, C8 .75, C4 .70, C5 .65 |

Dropped for poor fit: R3 (offshore oil rig), I6 (whales), I8 (ocean-floor maps), A7 (movie stunts, r = .37).

## Scoring (`src/lib/quiz/scoring.ts`)
- **Type score (0–100)**: mean of the type's answers, rescaled: `(mean - 1) / 4 * 100`.
- **Profile**: the top type, plus the second type only if it scores at least 40. The profile is "flat" when the top score is below 40 or all six are within 10 points. The UI then says interests are even.
- **Code**: the three strongest letters. Types that score 0 are left out. The code is for display only, because the occupations cover 54 of the 120 possible codes.

## Matching (`backend/src/modules/quiz/`)
- **Occupation match**: cosine similarity between the person's six scores and the occupation's six O*NET scores, × 100. One SQL query returns the closest occupations with their programs.
- **Subjects**: +5 per matching subject, up to +10, capped at 99%. `quiz.subjects.ts` maps O*NET code prefixes to school subjects. The mapping is a first estimate and needs review.
- **Variety**: an occupation that shares a program with a better match is skipped, unless fewer than 3 would remain.
- **Preferences**: programs that miss the university type, language or budget go last and are labelled. They are never hidden. Unknown tuition is not a miss, and budget-funded places always fit the budget.
- **Tuition**: full-time offerings of the latest academic year with places available.
- **No interest at all** (every answer 1): no occupations. The page links to the universities.

## Occupation data
Scores come from the O*NET Database (USDOL/ETA, CC BY 4.0), which requires the attribution shown on the results and exports. This is separate from the O*NET Interest Profiler above. See `backend/ai/riasec.csv` and `backend/prisma/catalog/README.md`.

## Files
- `content/quiz/questions.json`: the items, with source, citation and license
- `src/lib/quiz/`: `types.ts`, `scoring.ts`, `content.ts` (checks the JSON at load), `format.ts`, `useQuizState.ts`, `useQuizResult.ts` (profile plus API recommendations)
- `src/components/quiz/`: `QuizPage`, `QuizIntro`, `LikertQuestion`, `PreferenceStep`, `QuizProgress`, `QuizResults`, `OccupationMatches`, `OccupationCard`, `ShareResults`
- Strings: `content/locale/{bs,en}/quiz.json`, including `sharing` for exports

## Open points
- Real program catalogue and reviewed RIASEC codes per program (content-seed / Catalog API)
- Submit completed results for signed-in users and refresh the dashboard’s saved summaries.

The [language switcher](blueprint.md#route-locale-and-navigation) changes between `/quiz` and `/en/quiz`. Keep question IDs and scoring stable across languages.
- Review of the occupation–program links and the subject mapping
- Server persistence for signed-in users (blueprint: dashboard and `GET /me`)
- No locale switcher yet. The route selects Bosnian at `/quiz` and English at `/en/quiz`.
