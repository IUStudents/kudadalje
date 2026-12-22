-- KudaDalje catalog / IUS / universities
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

-- ius/universities.csv (1 row)
INSERT INTO universities
    (code, slug, sector, status, address, latitude, longitude, place_id, logo_url, backdrop_url, website_url, contact_email, contact_phone, deleted)
VALUES
    ('IUS', 'ius', 'private', 'draft', 'Hrasnička cesta 15, 71210 Ilidža', 43.82193344706963, 18.30901654232887, NULL, 'https://www.ius.edu.ba/sites/default/files/iuslogo-en.png', 'https://www.ius.edu.ba/sites/default/files/2022/2022-02/iushomeen.jpg', 'https://www.ius.edu.ba/', 'info@ius.edu.ba', '+387 33 957 101', false)
ON CONFLICT (code) DO NOTHING;

COMMIT;
