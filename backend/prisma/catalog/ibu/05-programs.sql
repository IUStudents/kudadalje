-- KudaDalje catalog / IBU / programs
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

-- ibu/programs.csv (12 rows)
INSERT INTO programs
    (faculty_id, slug, level, duration_semesters, ects, has_entrance_exam, teaching_language, status, deleted)
VALUES
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika'
        ),
        'graficki-dizajn-i-multimedija', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika'
        ),
        'digitalne-komunikacije-i-odnosi-s-javnoscu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika'
        ),
        'filmska-i-video-produkcija', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija'
        ),
        'menadzment', 'bachelor', 6, 180, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija'
        ),
        'medunarodni-odnosi-i-evropske-studije', 'bachelor', 6, 180, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija'
        ),
        'bankarstvo-i-finansije', 'bachelor', 6, 180, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo'
        ),
        'informacione-tehnologije', 'bachelor', 6, 180, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo'
        ),
        'arhitektura', 'bachelor', 6, 180, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo'
        ),
        'genetika-i-bioinzenjering', 'bachelor', NULL, NULL, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo'
        ),
        'elektrotehnika-i-elektronika', 'bachelor', 6, 180, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo'
        ),
        'gradevinarstvo', 'bachelor', NULL, NULL, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo'
        ),
        'stomatologija', 'integrated', 12, 360, NULL, 'en', 'draft', false
    )
ON CONFLICT (faculty_id, slug) DO NOTHING;

COMMIT;
