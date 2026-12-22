-- KudaDalje catalog / SSST / programs
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

-- ssst/programs.csv (9 rows)
INSERT INTO programs
    (faculty_id, slug, level, duration_semesters, ects, has_entrance_exam, teaching_language, status, deleted)
VALUES
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo'
        ),
        'racunarske-nauke', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo'
        ),
        'dizajn-i-razvoj-videoigara', 'bachelor', 6, 180, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'informacioni-sistemi'
        ),
        'informacioni-sistemi', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'ekonomija'
        ),
        'ekonomija', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'politologija'
        ),
        'politicke-nauke-i-medunarodni-odnosi', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina'
        ),
        'medicina', 'integrated', 12, 360, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina'
        ),
        'stomatologija', 'integrated', 12, 360, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina'
        ),
        'farmacija', 'integrated', 10, 300, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina'
        ),
        'zdravstveni-studij-smjer-radioloske-tehnologije', 'bachelor', NULL, NULL, NULL, 'en', 'draft', false
    )
ON CONFLICT (faculty_id, slug) DO NOTHING;

COMMIT;
