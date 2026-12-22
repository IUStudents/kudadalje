-- KudaDalje catalog / SSST / university_translations
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

INSERT INTO locales (code, name, sort_order) VALUES
    ('bs', 'Bosanski', 1),
    ('en', 'English', 2)
ON CONFLICT (code) DO NOTHING;

-- ssst/university_translations.csv (2 rows)
INSERT INTO university_translations
    (university_id, locale, name, about)
VALUES
    (
        (SELECT id FROM universities WHERE code = 'SSST'),
        'bs', 'Univerzitet Sarajevo School of Science and Technology', NULL
    ),
    (
        (SELECT id FROM universities WHERE code = 'SSST'),
        'en', 'Sarajevo School of Science and Technology', NULL
    )
ON CONFLICT (university_id, locale) DO NOTHING;

COMMIT;
