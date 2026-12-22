-- KudaDalje catalog / IBU / universities
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

-- ibu/universities.csv (1 row)
INSERT INTO universities
    (code, slug, sector, status, address, latitude, longitude, place_id, logo_url, backdrop_url, website_url, contact_email, contact_phone, deleted)
VALUES
    ('IBU', 'ibu', 'private', 'draft', 'Francuske revolucije bb, 71210 Ilidža', 43.81856, 18.31185, NULL, 'https://www.ibu.edu.ba/apple-touch-icon.png', 'https://www.ibu.edu.ba/_next/static/media/BURCH_Campus.9d54fa2e.webp', 'https://www.ibu.edu.ba/', 'info@ibu.edu.ba', '+387 33 944 400', false)
ON CONFLICT (code) DO NOTHING;

COMMIT;
