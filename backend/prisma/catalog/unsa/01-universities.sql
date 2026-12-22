-- KudaDalje catalog / UNSA / universities
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

-- unsa/universities.csv (1 row)
INSERT INTO universities
    (code, slug, sector, status, address, latitude, longitude, place_id, logo_url, backdrop_url, website_url, contact_email, contact_phone, deleted)
VALUES
    ('UNSA', 'unsa', 'public', 'draft', 'Obala Kulina bana 7/II, 71000 Sarajevo', 43.856571, 18.4181, NULL, 'https://www.unsa.ba/themes/unsa/logo.svg', 'https://international.unsa.ba/wp-content/uploads/2025/02/University_of_Sarajevo_Sarajevo_2023-07_PhotoByUNSA-1536x1024.jpg', 'https://www.unsa.ba/', 'javnost@unsa.ba', '+387 33 56 51 00', false)
ON CONFLICT (code) DO NOTHING;

COMMIT;
