-- KudaDalje catalog / IUS / university_translations
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

INSERT INTO locales (code, name, sort_order) VALUES
    ('bs', 'Bosanski', 1),
    ('en', 'English', 2)
ON CONFLICT (code) DO NOTHING;

-- ius/university_translations.csv (2 rows)
INSERT INTO university_translations
    (university_id, locale, name, about)
VALUES
    (
        (SELECT id FROM universities WHERE code = 'IUS'),
        'bs', 'Internacionalni univerzitet u Sarajevu', NULL
    ),
    (
        (SELECT id FROM universities WHERE code = 'IUS'),
        'en', 'International University of Sarajevo', NULL
    )
ON CONFLICT (university_id, locale) DO NOTHING;

COMMIT;
