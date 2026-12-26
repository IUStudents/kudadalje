-- Disposable browser test database only. Never publish or update real records.
DO $$
BEGIN
  IF current_database() <> 'forum_test' THEN
    RAISE EXCEPTION 'Expected the disposable forum_test database';
  END IF;
END $$;

INSERT INTO locales (code,name,sort_order) VALUES ('bs','Bosanski',1),('en','English',2)
ON CONFLICT (code) DO NOTHING;
INSERT INTO universities (code,slug,sector,status,address,latitude,longitude,logo_url,backdrop_url,website_url)
SELECT upper(slug),slug,'public','published','Test campus',43,18,
       'https://example.test/'||slug||'/logo','https://example.test/'||slug||'/campus','https://example.test/'||slug
FROM unnest(ARRAY['unsa','ius','ssst','ibu']) AS fixture(slug)
ON CONFLICT (slug) DO NOTHING;
