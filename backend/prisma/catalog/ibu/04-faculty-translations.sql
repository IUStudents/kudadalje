-- KudaDalje catalog / IBU / faculty_translations
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

INSERT INTO locales (code, name, sort_order) VALUES
    ('bs', 'Bosanski', 1),
    ('en', 'English', 2)
ON CONFLICT (code) DO NOTHING;

-- ibu/faculty_translations.csv (6 rows)
INSERT INTO faculty_translations
    (faculty_id, locale, name)
VALUES
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika'
        ),
        'bs', 'Fakultet za edukaciju i humanističke nauke'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika'
        ),
        'en', 'Faculty of Education and Humanities'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija'
        ),
        'bs', 'Fakultet za ekonomiju i društvene nauke'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija'
        ),
        'en', 'Faculty of Economics and Social Sciences'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo'
        ),
        'bs', 'Fakultet za inžinjering, prirodne i medicinske nauke'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo'
        ),
        'en', 'Faculty of Engineering, Natural and Medical Sciences'
    )
ON CONFLICT (faculty_id, locale) DO NOTHING;

COMMIT;
