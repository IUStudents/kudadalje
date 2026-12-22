-- KudaDalje catalog / SSST / universities
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

-- ssst/universities.csv (1 row)
INSERT INTO universities
    (code, slug, sector, status, address, latitude, longitude, place_id, logo_url, backdrop_url, website_url, contact_email, contact_phone, deleted)
VALUES
    ('SSST', 'ssst', 'private', 'draft', 'Hrasnička cesta 3a, 71000 Sarajevo', 43.8238535, 18.3084046, NULL, 'https://ssst.edu.ba/assets/img/logo_ssst.png', 'https://ssst.edu.ba/assets/img/homepage_slider.webp', 'https://ssst.edu.ba/', 'administration@ssst.edu.ba', '+387 33 975 002', false)
ON CONFLICT (code) DO NOTHING;

COMMIT;
