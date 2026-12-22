-- KudaDalje catalog / SSST / faculties
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

-- ssst/faculties.csv (5 rows)
INSERT INTO faculties
    (university_id, slug, status, latitude, longitude, place_id, deleted)
VALUES
    (
        (SELECT id FROM universities WHERE code = 'SSST'),
        'racunarstvo', 'draft', 43.8238535, 18.3084046, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'SSST'),
        'informacioni-sistemi', 'draft', 43.8238535, 18.3084046, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'SSST'),
        'ekonomija', 'draft', 43.8238535, 18.3084046, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'SSST'),
        'politologija', 'draft', 43.8238535, 18.3084046, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'SSST'),
        'medicina', 'draft', 43.8238535, 18.3084046, NULL, false
    )
ON CONFLICT (university_id, slug) DO NOTHING;

COMMIT;
