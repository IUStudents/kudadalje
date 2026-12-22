-- KudaDalje catalog / SSST / faculty_translations
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

INSERT INTO locales (code, name, sort_order) VALUES
    ('bs', 'Bosanski', 1),
    ('en', 'English', 2)
ON CONFLICT (code) DO NOTHING;

-- ssst/faculty_translations.csv (10 rows)
INSERT INTO faculty_translations
    (faculty_id, locale, name)
VALUES
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo'
        ),
        'bs', 'Fakultet za kompjuterske nauke'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo'
        ),
        'en', 'Faculty of Computer Science'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'informacioni-sistemi'
        ),
        'bs', 'Fakultet za informacione sisteme'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'informacioni-sistemi'
        ),
        'en', 'Faculty of Information Systems'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'ekonomija'
        ),
        'bs', 'Fakultet za ekonomiju'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'ekonomija'
        ),
        'en', 'Faculty of Economics'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'politologija'
        ),
        'bs', 'Fakultet za političke nauke i međunarodne odnose'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'politologija'
        ),
        'en', 'Faculty of Political Science and International Relations'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina'
        ),
        'bs', 'Medicinski fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina'
        ),
        'en', 'Faculty of Medicine'
    )
ON CONFLICT (faculty_id, locale) DO NOTHING;

COMMIT;
