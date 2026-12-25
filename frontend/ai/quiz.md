# Match quiz (`/quiz`): concept and scoring

## What the user does
1. Rates 24 activities from 1 (would hate it) to 5 (would love it). There are 4 per RIASEC type, shown interleaved (R, I, A, S, E, C, R, ...).
2. Answers 4 practical questions: favourite subjects (multi-select), public or private university, language of study, and budget.
3. Gets an interest profile (e.g. "Investigator + Doer"), scores by type, and the top 3 programs, each with a match % and a short reason.

It takes about 3 minutes. Everything runs in the browser. Guest progress uses `sessionStorage` (`kudadalje.quiz.v1`). Each demo account has separate progress in `kudadalje.accounts.v2`. The current [dashboard](Dashboard.md#current-sign-in-and-dashboard) lists saved Holland codes and dates from `GET /api/users/me`. Completing the browser quiz does not update that list. [Share](QuizResultsExport.md) offers direct sharing, clipboard or manual copy, a printable PDF and an anonymous PNG. No quiz data goes to the application server.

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
- **Program match**: each program has a 3-letter Holland code (`riasec`, e.g. `IRC`), weighted 3/2/1. The match is the **cosine similarity** between the six scores and that vector, × 100. Cosine compares the shape of the profile, so a pure Investigator gets 80% on an `I__` program, not 50%.
- **Subjects**: +5 per subject that matches the program, up to +10. The match is capped at 99%.
- **Filters**: university type, language and budget are hard filters. If fewer than 3 programs pass, the best of the rest fill the gap and are labelled with the filter they fail.
- **Reason**: the program letter that contributes most, the user's score on it, and any matched subjects.

### Sanity check (5 test personas)
| Persona | Profile | Top 3 |
|---|---|---|
| I = 5, others = 1 | I | computer science, software eng., medicine (80%) |
| I = 5, R = 4, likes math + informatics | I+R | computer science 99%, software eng. 99%, engineering 96% |
| all 3 | flat | all 65% |
| S = 5, A = 4, others = 2 | S+A | teacher education 94%, psychology 84%, journalism 74% |
| I = 5, English + free only | I | none pass the filters; the fill-ins are labelled |

## Files
- `content/quiz/questions.json`: the items, with source, citation and license
- `content/quiz/programs.sample.json`: **placeholder** programs with RIASEC codes. Replace with the real catalogue, keeping the same shape. The codes are first-pass estimates and need review.
- `src/lib/quiz/`: `types.ts`, `scoring.ts`, `content.ts` (checks the JSON at load), `format.ts`, `useQuizState.ts`
- `src/components/quiz/`: `QuizPage`, `QuizIntro`, `LikertQuestion`, `PreferenceStep`, `QuizProgress`, `QuizResults`, `ShareResults`
- Strings: `content/locale/{bs,en}/quiz.json`, including `sharing` for exports

## Open points
- Real program catalogue and reviewed RIASEC codes per program (content-seed / Catalog API)
- Submit completed results for signed-in users and refresh the dashboard’s saved summaries.

The [language switcher](blueprint.md#route-locale-and-navigation) changes between `/quiz` and `/en/quiz`. Keep question IDs and scoring stable across languages.
