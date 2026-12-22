-- KudaDalje catalog / SSST / program_offerings
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

-- ssst/program_offerings.csv (36 rows)
INSERT INTO program_offerings
    (program_id, academic_year_start, study_mode, funding_type, quota, annual_tuition_domestic_bam, annual_tuition_foreign_bam, updated_by)
VALUES
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'racunarske-nauke'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'racunarske-nauke'
        ),
        2026, 'full_time', 'self_funded', NULL, 11343.80, 15646.65, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'racunarske-nauke'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'racunarske-nauke'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'dizajn-i-razvoj-videoigara'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'dizajn-i-razvoj-videoigara'
        ),
        2026, 'full_time', 'self_funded', NULL, 15255.45, 15255.45, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'dizajn-i-razvoj-videoigara'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'dizajn-i-razvoj-videoigara'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'informacioni-sistemi' AND p.slug = 'informacioni-sistemi'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'informacioni-sistemi' AND p.slug = 'informacioni-sistemi'
        ),
        2026, 'full_time', 'self_funded', NULL, 11343.80, 15646.65, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'informacioni-sistemi' AND p.slug = 'informacioni-sistemi'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'informacioni-sistemi' AND p.slug = 'informacioni-sistemi'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'ekonomija' AND p.slug = 'ekonomija'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'ekonomija' AND p.slug = 'ekonomija'
        ),
        2026, 'full_time', 'self_funded', NULL, 11343.80, 15646.65, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'ekonomija' AND p.slug = 'ekonomija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'ekonomija' AND p.slug = 'ekonomija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'politologija' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'politologija' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi'
        ),
        2026, 'full_time', 'self_funded', NULL, 11343.80, 15646.65, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'politologija' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'politologija' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'medicina'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'medicina'
        ),
        2026, 'full_time', 'self_funded', NULL, 15451.05, 25816.95, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'medicina'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'medicina'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'stomatologija'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'stomatologija'
        ),
        2026, 'full_time', 'self_funded', NULL, 15451.05, 25816.95, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'stomatologija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'stomatologija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'farmacija'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'farmacija'
        ),
        2026, 'full_time', 'self_funded', NULL, 15451.05, 25816.95, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'farmacija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'farmacija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'zdravstveni-studij-smjer-radioloske-tehnologije'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'zdravstveni-studij-smjer-radioloske-tehnologije'
        ),
        2026, 'full_time', 'self_funded', NULL, 9583.57, 9583.57, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'zdravstveni-studij-smjer-radioloske-tehnologije'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'zdravstveni-studij-smjer-radioloske-tehnologije'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    )
ON CONFLICT (program_id, academic_year_start, study_mode, funding_type) DO NOTHING;

COMMIT;
