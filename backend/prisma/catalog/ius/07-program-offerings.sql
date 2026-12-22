-- KudaDalje catalog / IUS / program_offerings
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

-- ius/program_offerings.csv (41 rows)
INSERT INTO program_offerings
    (program_id, academic_year_start, study_mode, funding_type, quota, annual_tuition_domestic_bam, annual_tuition_foreign_bam, updated_by)
VALUES
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'racunarske-nauke-i-inzinjering'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'elektrotehnika-i-elektronika'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'genetika-i-bioinzinjering'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'masinstvo'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'arhitektura'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'softverski-inzinjering'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'umjetna-inteligencija-i-inzinjering-podataka'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'ekonomija'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'menadzment'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'medunarodno-poslovanje-i-finansije'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'medunarodni-odnosi-i-diplomatija'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'engleski-jezik-i-knjizevnost'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'vizualne-umjetnosti-i-dizajn-vizualnih-komunikacija-vacd'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'psihologija'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'mediji-i-komunikacija'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law' AND p.slug = 'opce-pravo'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu' AND p.slug = 'engleski-jezik-i-knjizevnost-nastavnicki-smjer'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu' AND p.slug = 'turski-jezik-i-knjizevnost-nastavnicki-smjer'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'masinstvo-itu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'arhitektura-itu'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'ekonomija-itu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'elektrotehnika-i-elektronika-komunikacije-itu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'racunarske-nauke-i-inzinjering-itu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'bioinzinjering-itu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'ekonomija-iu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'menadzment-iu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi-iu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'racunarske-nauke-i-inzinjering-iu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'engleski-jezik-i-knjizevnost-iu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law' AND p.slug = 'pravo-iu'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'umjetna-inteligencija-i-inzinjering-podataka-iu'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'racunarski-inzinjering-mu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'bioinzinjering-mu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu' AND p.slug = 'engleski-jezik-i-knjizevnost-nastavnicki-smjer-mu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law' AND p.slug = 'pravo-mu'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'psihologija-mu'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'menadzment-mu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms' AND p.slug = 'medicina'
        ),
        2026, 'full_time', 'self_funded', NULL, 16135.60, 26892.66, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms' AND p.slug = 'dentalna-medicina-sbu'
        ),
        2026, 'full_time', 'self_funded', NULL, 12908.48, 21514.13, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms' AND p.slug = 'dentalna-medicina'
        ),
        2026, 'full_time', 'self_funded', NULL, NULL, NULL, NULL
    )
ON CONFLICT (program_id, academic_year_start, study_mode, funding_type) DO NOTHING;

COMMIT;
