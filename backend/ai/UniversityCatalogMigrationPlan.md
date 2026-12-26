# KudaDalje — University catalog migration and import plan

## Current implementation · 25 December 2026

The [catalog import guide](../prisma/catalog/README.md) describes the SQL available on staging’s branch. The combined transaction and individual scripts use the existing schema, generate UUIDv7 IDs for new rows and skip conflicting keys. New entries are drafts. The [API visibility gap](blueprint.md#catalog-and-service-targets) still needs attention before public use.

| Input | UNSA | IUS | IBU | SSST | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Programs | 170 | 41 | 12 | 9 | 232 |
| Offerings | 582 | 41 | 48 | 36 | 707 |

The scripts also include four universities, 40 faculties and paired Bosnian and English translations. Source counts do not confirm a database import. Verify the target database and publication state separately.

## Original proposal

Sections 1–5 record the earlier 237-row source review and proposed schema changes. Use the import guide for current paths and commands. The current schema still uses a single teaching language and BAM tuition fields. The broader migration and reconciliation of the original records remain unverified.

## 1. Objective and source data

Preserve all 237 records from the four 2026/27 catalogs in PostgreSQL, including every retained CSV field, original fee, currency and admission caveat. Keep incomplete records private until reviewed.

| University | File in `frontend/public/assets/` | Rows | Currencies |
| --- | --- | ---: | --- |
| UNSA | `unsa.csv` | 173 | BAM |
| IUS | `ius-programs-2026-27.csv` | 43 | BAM, EUR |
| IBU | `ibu_rebuilt.csv` | 12 | BAM |
| SSST | `ssst.csv` | 9 | BAM |
| **Total** | | **237** | |

The local database review found two demo universities, three faculties, four programs and three offerings. None of the four real universities was present. Preserve the existing demo records, users, bookmarks and relationships.

Keep the CSVs unchanged. Frontend UI work, an administration panel, account changes and deletion of existing records are outside this plan.

## 2. Prisma and PostgreSQL migration

Update the [Prisma schema](../prisma/schema.prisma) and add a new SQL migration. Leave applied migrations intact. Update the matching PostgreSQL constraints, Zod contracts, query mappings and synthetic seed statements together.

### Universities and faculties

- Allow missing latitude and longitude on universities and faculties.
- Allow draft universities to omit addresses, logos, backdrops and website URLs. Require verified addresses and assets before publication.
- Reuse verified metadata and compatible slugs. Preserve existing UUIDs. Leave unknown coordinates blank.

### Programs and translations

- Extend the degree-level constraint and API validation with `professional` for the three UNSA professional programs.
- Replace the single teaching language with a list supporting `bs`, `en` and `tr`. Preserve existing language values and use an empty list for unknown languages. Keep teaching languages separate from interface locales.
- Add an optional partner route identifier for IUS. Preserve localized department and partner faculty labels in `ProgramTranslation`.
- Keep duration, ECTS and entrance exam fields nullable. Allow null translation content while retaining validation for supplied descriptions.
- Keep generated search fields on `program_translations`. Remove the stale `Program.contentTsv` declaration from Prisma. The local database has no corresponding column on `programs`.
- Follow the [backend localization guide](blueprint.md#localization) for Bosnian and English catalog text.

### Tuition and offerings

Replace the two BAM-specific tuition fields on `ProgramOffering` with the following fields.

```prisma
annualTuitionDomestic Decimal? @db.Decimal(10, 2)
domesticCurrency      String?  @db.Char(3)
annualTuitionForeign  Decimal? @db.Decimal(10, 2)
foreignCurrency       String?  @db.Char(3)
```

Preserve existing populated amounts and assign them `BAM`. Require a supported currency for each populated amount. Keep domestic and international currencies independent. IUS has 40 domestic BAM fees, two domestic EUR fees and 42 international EUR fees. Preserve all amounts without conversion or rounding.

Retain the unique offering key of program, academic year, study mode and funding type. Map study categories as follows.

| CSV quota | Study mode | Funding type | Associated domestic fee |
| --- | --- | --- | --- |
| `seats_budget` | `full_time` | `budget` | Separate enrollment charge |
| `seats_self_financed` | `full_time` | `self_funded` | `tuition_self_financed_bih_bam` |
| `seats_part_time` | `part_time` | `self_funded` | `tuition_part_time_bih_bam` |
| `seats_distance` | `distance` | `self_funded` | `tuition_distance_bih_bam` |

Map `tuition_foreign_full_time_bam` to foreign full-time tuition. For IUS, pair `annual_fee_bih` with `bih_currency` and `annual_fee_international` with `intl_currency`. Leave unsupported or uncertain classifications in staging for review.

### Annual admissions

Add `ProgramAdmission` with a unique key on `programId` and `academicYearStart`.

| Field | Type | Purpose |
| --- | --- | --- |
| `id` | UUID | Admission record identifier |
| `programId` | UUID | Parent program |
| `academicYearStart` | SmallInt | First year of the admission cycle |
| `seatsTotal` | Nullable integer | Official published total |
| `seatsForeign` | Nullable integer | Foreign applicant quota |
| `budgetEnrollmentBam` | Nullable decimal | Budget enrollment charge, separate from tuition |
| `feeStatus` | Nullable string | Fee verification status |
| `intakeStatus` | Nullable string | Confirmed, conditional or unconfirmed intake |

Add `ProgramAdmissionTranslation`, keyed by admission and locale, for quota explanations, fee caveats and admission notes. Preserve the original wording in staging.

Keep official totals independent from category sums. UNSA's International Medical Degree Program lists the same 30 shared places in two categories. Ekonomika agroindustrije reports 15 places while its categories sum to 16. Preserve both reported totals and flag discrepancies for review.

## 3. Repeatable import

Build a dedicated backend importer separate from the [synthetic seed](../prisma/seed/README.md). Start with a dry run that reports validation failures and unresolved mappings without writing to the database.

1. Parse all four CSVs, validate their headers and row counts, and retain every original field in private staging. Record the source filename and row number for review.
2. Resolve universities and faculties against a reviewed mapping. Reuse compatible frontend slugs and existing database identities.
3. Resolve each program using stable identifiers. Distinguish IUS partner routes, UNSA departments and different program durations. Keep slugs unique within each faculty and at most 120 characters long.
4. Create or update draft programs and translations, followed by annual admissions and study-mode offerings. Use transactional upserts and preserve UUIDs on repeat imports.
5. Report which rows were mapped, which remain in staging and why. Account for each source row once in the reconciliation report.

| Input | Database representation |
| --- | --- |
| `2026/2027` or `2026/27` | `2026` |
| `prvi` | `bachelor` |
| `integrisani` | `integrated` |
| `stručni` | `professional` |
| `duration_years` or `years` | Years multiplied by two |
| `en;tr` | English and Turkish |
| Empty numeric value | `NULL` |
| Explicit zero | `0` |

## 4. Private review and publication

New records start unpublished. Keep rows with unresolved required relationships in private staging. Promote structurally complete records to drafts. Require review and paired Bosnian and English names before publication. Optional facts may remain unknown after review.

The following counts overlap. They describe missing information in the source files.

| Review item | Affected rows |
| --- | ---: |
| IUS faculty assignment missing | 43 |
| IUS degree level missing | 43 |
| Teaching language unspecified | 196 |
| Duration and ECTS missing | 5 |
| Annual tuition missing | 116 |
| Dedicated program description missing | 237 |
| Separate English program name missing | 194 |
| Conditional or unconfirmed IUS intake | 3 |

Before loading drafts, update public catalog and comparison queries to require published, non-deleted records at every applicable level. Apply the same checks to list counts, detail lookups, nested faculties, direct program comparisons and public catalog exports. The existing deletion checks alone can expose drafts.

## 5. Verification and rollout

1. Validate the migration against local Docker PostgreSQL before staging. Confirm existing BAM values, identifiers, users, bookmarks and relationships survive.
2. Reconcile all 237 source rows and every retained field against normalized records or private staging. Verify the 44 EUR amounts, fractional BAM prices, explicit zeros and missing values.
3. Check shared quotas, duplicate program names, partner routes, multilingual teaching and the three professional programs. Confirm the importer keeps unresolved records private.
4. Repeat the import and verify stable UUIDs and unchanged record counts. Confirm a failed transaction leaves no partial catalog updates.
5. Verify public searches, counts, detail pages, comparisons and exports exclude drafts and unpublished parents. Check both locales.
6. Run backend typecheck, build and affected tests when explicitly authorized under the [backend guide](AGENTS.md). Review the reconciliation report before staging deployment.
