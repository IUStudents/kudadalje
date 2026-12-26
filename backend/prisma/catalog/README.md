# University catalog imports

These PostgreSQL files contain the draft 2026/27 catalogs for UNSA, IUS, IBU and SSST. The values are embedded in the SQL, so the target environment does not need the CSVs. The imports run independently of the synthetic seed and never create demo accounts.

## Before importing

- Use the backend's installed dependencies and a PostgreSQL database with all project migrations applied, including the migration that creates `program_offerings`.
- Run the commands from `backend/`. Check that `DATABASE_URL` in the Prisma configuration points to the intended database.
- Choose the combined import or the individual files. To preview the data, read the SQL files directly. Running a command below writes to the configured database.

## Import all four universities

```sh
npx prisma db execute --file prisma/catalog/import-all.sql
```

The combined file wraps all four universities in one transaction. An error rolls back the entire import. A successful import preserves the draft status of new catalog records.

## Import individual files

Use the directory for the university you want (`unsa`, `ius`, `ibu` or `ssst`). For example, to import UNSA, run these commands in order and stop if one fails.

```sh
npx prisma db execute --file prisma/catalog/unsa/01-universities.sql
npx prisma db execute --file prisma/catalog/unsa/02-university-translations.sql
npx prisma db execute --file prisma/catalog/unsa/03-faculties.sql
npx prisma db execute --file prisma/catalog/unsa/04-faculty-translations.sql
npx prisma db execute --file prisma/catalog/unsa/05-programs.sql
npx prisma db execute --file prisma/catalog/unsa/06-program-translations.sql
npx prisma db execute --file prisma/catalog/unsa/07-program-offerings.sql
```

Each file commits independently. If a file fails, earlier successful files remain committed. Correct the cause and rerun the failed file before continuing. You can run a single file when its parent records already exist. Faculties require universities, programs require faculties, and offerings require programs. Each translation requires its corresponding entity.

## Generated IDs and repeat imports

PostgreSQL assigns new universities, faculties, programs and offerings a UUIDv7 through the migrated tables’ `DEFAULT uuidv7()`. The CSV UUIDs are kept only for source reconciliation. The SQL looks up the current database IDs, so children also attach to matching records from earlier UUIDv5 imports.

Each insert uses `ON CONFLICT (...) DO NOTHING` with the following keys. Rerunning the import fills in missing rows and preserves existing IDs and edits.

| Table               | Key used to recognize an existing row                        |
| ------------------- | ------------------------------------------------------------ |
| `universities`      | University code                                              |
| `faculties`         | University ID and faculty slug                               |
| `programs`          | Faculty ID and program slug                                  |
| Translation tables  | Parent ID and locale                                         |
| `program_offerings` | Program ID, academic year start, study mode and funding type |

Parent lookups start with the university code, then use the faculty slug and, when needed, the program slug within that faculty. A slug can therefore appear under different parents. Changing a key can make a row appear new. Apply changes to existing rows separately.

- A missing parent makes its scalar lookup return `NULL`. The required foreign key then fails its `NOT NULL` constraint and rolls back the transaction.
- Other unique constraints still apply. For example, a new university code with an existing university slug fails the transaction.
- The combined script and each translation script insert missing `bs` and `en` locales without changing existing locale settings. The counts below exclude these prerequisites.

## Expected catalog rows

| Table                     | UNSA | IUS | IBU | SSST |     Total |
| ------------------------- | ---: | --: | --: | ---: | --------: |
| `universities`            |    1 |   1 |   1 |    1 |         4 |
| `university_translations` |    2 |   2 |   2 |    2 |         8 |
| `faculties`               |   26 |   6 |   3 |    5 |        40 |
| `faculty_translations`    |   52 |  12 |   6 |   10 |        80 |
| `programs`                |  170 |  41 |  12 |    9 |       232 |
| `program_translations`    |  340 |  82 |  24 |   18 |       464 |
| `program_offerings`       |  582 |  41 |  48 |   36 |       707 |
| **Total**                 | 1173 | 185 |  96 |   81 | **1,535** |

These are source counts. Existing keys reduce the number of newly inserted rows. Of the 707 offerings, 282 have an explicit zero quota and 50 have an unknown quota (`NULL`).

The numbered files correspond to the CSVs under `frontend/public/assets/catalog/<university>/` in the repository. The review CSV is supporting documentation and stays outside the import. When the catalog changes, keep the individual files and the combined file in sync. The snapshot was checked offline against the CSVs and Prisma mappings. No database execution was performed.

## Occupations

`import-occupations.sql` adds O*NET occupations, their names and the study programs that lead to them. The quiz recommendations need this data. Apply all migrations and run `import-all.sql` first:

```sh
npx prisma db execute --file prisma/catalog/import-occupations.sql
```

| Table                     | Rows | Key used to recognize an existing row |
| ------------------------- | ---: | ------------------------------------- |
| `occupations`             |  127 | O*NET code                            |
| `occupation_translations` |  254 | Occupation ID and locale              |
| `program_occupations`     |  440 | Occupation ID and program ID          |

- The source is `backend/ai/riasec.csv`. Its `programs` column lists `university/faculty/program` keys. All 232 programs have at least one occupation.
- A missing program rolls back the entire file.
- The synthetic seed can run before or after this import. A database seeded with the older demo occupations keeps their old names and scores, because existing rows are not changed.
- The scores come from the O*NET Database by USDOL/ETA, used under CC BY 4.0. Keep the attribution wherever the data is shown.
- Tested on a disposable PostgreSQL 18 database on 2026-12-24, together with `import-all.sql`, repeated and in both seed orders.
