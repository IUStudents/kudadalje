-- KudaDalje catalog / UNSA / faculties
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

-- unsa/faculties.csv (26 rows)
INSERT INTO faculties
    (university_id, slug, status, latitude, longitude, place_id, deleted)
VALUES
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'alu', 'draft', 43.856059, 18.417811, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'asu', 'draft', 43.8568149, 18.4225073, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'af', 'draft', 43.873835, 18.412075, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'efsa', 'draft', 43.858589, 18.424719, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'etf', 'draft', 43.856089, 18.398661, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'fin', 'draft', 43.86141, 18.42939, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'fkkss', 'draft', 43.856044, 18.398104, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'fpn', 'draft', 43.854961, 18.418961, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'fasto', 'draft', 43.873875, 18.411042, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'fsk', 'draft', 43.856089, 18.398661, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'fzs', 'draft', 43.867906, 18.416544, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'ffsa', 'draft', 43.856089, 18.398661, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'ff', 'draft', 43.8550842, 18.4044522, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'gf', 'draft', 43.873835, 18.412075, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'kbf', 'draft', 43.861074, 18.42543, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'mef', 'draft', 43.853744, 18.396397, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'mf', 'draft', 43.8654058, 18.4139067, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'mas', 'draft', 43.8603739, 18.4248984, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'pf', 'draft', 43.854961, 18.418961, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'ppf', 'draft', 43.856089, 18.398661, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'pravo', 'draft', 43.856571, 18.4181, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'pmf', 'draft', 43.853777, 18.390653, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'sf', 'draft', 43.864418, 18.413091, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'sumarstvo', 'draft', 43.850849, 18.401003, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'vf', 'draft', 43.852255, 18.38006, NULL, false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'fu', 'draft', 43.900357, 18.350124, NULL, false
    )
ON CONFLICT (university_id, slug) DO NOTHING;

COMMIT;
