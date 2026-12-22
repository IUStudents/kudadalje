-- KudaDalje catalog / IUS / faculties
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

-- ius/faculties.csv (6 rows)
INSERT INTO faculties
    (university_id, slug, status, latitude, longitude, place_id, deleted)
VALUES
    (
        (SELECT id FROM universities WHERE code = 'IUS'),
        'fens', 'draft', 43.82193344706963, 18.30901654232887, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'IUS'),
        'fass', 'draft', 43.82193344706963, 18.30901654232887, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'IUS'),
        'fba', 'draft', 43.82193344706963, 18.30901654232887, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'IUS'),
        'law', 'draft', 43.82193344706963, 18.30901654232887, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'IUS'),
        'fedu', 'draft', 43.82193344706963, 18.30901654232887, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'IUS'),
        'fms', 'draft', 43.82193344706963, 18.30901654232887, NULL, false
    )
ON CONFLICT (university_id, slug) DO NOTHING;

COMMIT;
