-- KudaDalje catalog / IBU / faculties
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

-- ibu/faculties.csv (3 rows)
INSERT INTO faculties
    (university_id, slug, status, latitude, longitude, place_id, deleted)
VALUES
    (
        (SELECT id FROM universities WHERE code = 'IBU'),
        'humanistika', 'draft', 43.81856, 18.31185, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'IBU'),
        'ekonomija', 'draft', 43.81856, 18.31185, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'IBU'),
        'inzenjerstvo', 'draft', 43.81856, 18.31185, NULL, false
    )
ON CONFLICT (university_id, slug) DO NOTHING;

COMMIT;
