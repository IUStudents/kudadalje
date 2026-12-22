-- KudaDalje catalog / IUS / faculty_translations
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

INSERT INTO locales (code, name, sort_order) VALUES
    ('bs', 'Bosanski', 1),
    ('en', 'English', 2)
ON CONFLICT (code) DO NOTHING;

-- ius/faculty_translations.csv (12 rows)
INSERT INTO faculty_translations
    (faculty_id, locale, name)
VALUES
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'bs', 'Fakultet prirodnih i tehničkih nauka'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'en', 'Faculty of Engineering and Natural Sciences'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass'
        ),
        'bs', 'Fakultet umjetnosti i društvenih nauka'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass'
        ),
        'en', 'Faculty of Arts and Social Sciences'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'bs', 'Fakultet menadžmenta i javne uprave'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'en', 'Faculty of Business and Administration'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law'
        ),
        'bs', 'Pravni fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law'
        ),
        'en', 'Faculty of Law'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu'
        ),
        'bs', 'Edukacijski fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu'
        ),
        'en', 'Faculty of Education'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms'
        ),
        'bs', 'Fakultet medicinskih nauka'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms'
        ),
        'en', 'Faculty of Medical Sciences'
    )
ON CONFLICT (faculty_id, locale) DO NOTHING;

COMMIT;
