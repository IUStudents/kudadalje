-- KudaDalje catalog / All universities / 1,535 catalog rows
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

INSERT INTO locales (code, name, sort_order) VALUES
    ('bs', 'Bosanski', 1),
    ('en', 'English', 2)
ON CONFLICT (code) DO NOTHING;

-- unsa/universities.csv (1 row)
INSERT INTO universities
    (code, slug, sector, status, address, latitude, longitude, place_id, logo_url, backdrop_url, website_url, contact_email, contact_phone, deleted)
VALUES
    ('UNSA', 'unsa', 'public', 'published', 'Obala Kulina bana 7/II, 71000 Sarajevo', 43.856571, 18.4181, NULL, '/assets/unsa/logo.svg', '/assets/unsa/backdrop', 'https://www.unsa.ba/', 'javnost@unsa.ba', '+387 33 56 51 00', false)
ON CONFLICT (code) DO NOTHING;

-- unsa/university_translations.csv (2 rows)
INSERT INTO university_translations
    (university_id, locale, name, about)
VALUES
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'bs', 'Univerzitet u Sarajevu', NULL
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'en', 'University of Sarajevo', NULL
    )
ON CONFLICT (university_id, locale) DO NOTHING;

-- unsa/faculties.csv (26 rows)
INSERT INTO faculties
    (university_id, slug, status, latitude, longitude, place_id, deleted)
VALUES
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'alu', 'published', 43.856059, 18.417811, 'ChIJk4CjNtvIWEcRD1oVw0-NHug', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'asu', 'published', 43.8568149, 18.4225073, 'ChIJ_SMppMXIWEcR9Nj56e-PydA', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'af', 'published', 43.873835, 18.412075, 'ChIJxTz9etXIWEcRn8xWeJT2V7E', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'efsa', 'published', 43.858589, 18.424719, 'ChIJfzRKRM_IWEcRv6Ty8xVmOLg', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'etf', 'published', 43.856089, 18.398661, 'ChIJo1eq7iPJWEcRAtrHyoOlv1w', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'fin', 'published', 43.86141, 18.42939, 'ChIJybTJZMnIWEcR2sH__MPOf2o', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'fkkss', 'published', 43.856044, 18.398104, 'ChIJT0Gu0SPJWEcRHcZ8ScH_sXc', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'fpn', 'published', 43.854961, 18.418961, 'ChIJNZtOScTIWEcRQ4PgFJq9wwo', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'fasto', 'published', 43.873875, 18.411042, 'ChIJDZbjGtTOWEcRmFAg7eCyG_A', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'fsk', 'published', 43.856089, 18.398661, 'ChIJO3Au1yPJWEcRwqs49N5I8es', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'fzs', 'published', 43.867906, 18.416544, 'ChIJJZYmg9XOWEcRwlTjN_uYXeU', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'ffsa', 'published', 43.856089, 18.398661, 'ChIJ1ccBdiPJWEcRZG_n5OPPRd4', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'ff', 'published', 43.8550842, 18.4044522, 'ChIJp6pdjyDJWEcRxIXJ8ExJ5sE', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'gf', 'published', 43.873835, 18.412075, 'ChIJ8UzvZNXIWEcRNhhb0z5Cgaw', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'kbf', 'published', 43.861074, 18.42543, 'ChIJtdN88c7IWEcRlXrMEa3Ubkc', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'mef', 'published', 43.853744, 18.396397, 'ChIJR3sJAyLJWEcRFFkX8kAYfQw', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'mf', 'published', 43.8654058, 18.4139067, 'ChIJXU0_ydXIWEcRzMZ_KT_idJ8', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'mas', 'published', 43.8603739, 18.4248984, 'ChIJT1HA_c7IWEcRSiotSDd9Qjk', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'pf', 'published', 43.854961, 18.418961, 'ChIJKVmRTcTIWEcRF-iPa9jXoUw', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'ppf', 'published', 43.856089, 18.398661, 'ChIJK2oBbiTJWEcRGLgkstfkFVU', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'pravo', 'published', 43.856571, 18.4181, 'ChIJGedQkIfJWEcRG7odMr03m2M', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'pmf', 'published', 43.853777, 18.390653, 'ChIJw_LLbyLJWEcRJijupHSsaNA', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'sf', 'published', 43.864418, 18.413091, 'ChIJXU0_ydXIWEcRzMZ_KT_idJ8', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'sumarstvo', 'published', 43.850849, 18.401003, 'ChIJ3Y1AyB_JWEcRRQ7A-xP2HZA', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'vf', 'published', 43.852255, 18.38006, 'ChIJxQsWYhTJWEcRkw6tE-lCnGY', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'UNSA'),
        'fu', 'published', 43.900357, 18.350124, 'ChIJgR_WpEHMWEcR3-BCkGYzjto', false
    )
ON CONFLICT (university_id, slug) DO NOTHING;

-- unsa/faculty_translations.csv (52 rows)
INSERT INTO faculty_translations
    (faculty_id, locale, name)
VALUES
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu'
        ),
        'bs', 'Akademija likovnih umjetnosti'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu'
        ),
        'en', 'Academy of Fine Arts'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu'
        ),
        'bs', 'Akademija scenskih umjetnosti'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu'
        ),
        'en', 'Academy of Performing Arts'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'af'
        ),
        'bs', 'Arhitektonski fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'af'
        ),
        'en', 'Faculty of Architecture'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa'
        ),
        'bs', 'Ekonomski fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa'
        ),
        'en', 'School of Economics and Business'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf'
        ),
        'bs', 'Elektrotehnički fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf'
        ),
        'en', 'Faculty of Electrical Engineering'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fin'
        ),
        'bs', 'Fakultet islamskih nauka'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fin'
        ),
        'en', 'Faculty of Islamic Studies'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss'
        ),
        'bs', 'Fakultet za kriminalistiku, kriminologiju i sigurnosne studije'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss'
        ),
        'en', 'Faculty of Criminal Justice, Criminology and Security Studies'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn'
        ),
        'bs', 'Fakultet političkih nauka u Sarajevu'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn'
        ),
        'en', 'Faculty of Political Science'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto'
        ),
        'bs', 'Fakultet sporta i tjelesnog odgoja'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto'
        ),
        'en', 'Faculty of Sport and Physical Education'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk'
        ),
        'bs', 'Fakultet za saobraćaj i komunikacije'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk'
        ),
        'en', 'Faculty of Traffic and Communications'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs'
        ),
        'bs', 'Fakultet zdravstvenih studija'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs'
        ),
        'en', 'Faculty of Health Studies'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ffsa'
        ),
        'bs', 'Farmaceutski fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ffsa'
        ),
        'en', 'Faculty of Pharmacy'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'bs', 'Filozofski fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'en', 'Faculty of Philosophy'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf'
        ),
        'bs', 'Građevinski fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf'
        ),
        'en', 'Faculty of Civil Engineering'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'kbf'
        ),
        'bs', 'Katolički bogoslovni fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'kbf'
        ),
        'en', 'Catholic Faculty of Theology'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'bs', 'Mašinski fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'en', 'Faculty of Mechanical Engineering'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf'
        ),
        'bs', 'Medicinski fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf'
        ),
        'en', 'Faculty of Medicine'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'bs', 'Muzička akademija'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'en', 'Academy of Music'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf'
        ),
        'bs', 'Pedagoški fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf'
        ),
        'en', 'Faculty of Educational Sciences'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf'
        ),
        'bs', 'Poljoprivredno-prehrambeni fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf'
        ),
        'en', 'Faculty of Agriculture and Food Sciences'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pravo'
        ),
        'bs', 'Pravni fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pravo'
        ),
        'en', 'Faculty of Law'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'bs', 'Prirodno-matematički fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'en', 'Faculty of Science'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf'
        ),
        'bs', 'Stomatološki fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf'
        ),
        'en', 'Faculty of Dentistry'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo'
        ),
        'bs', 'Šumarski fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo'
        ),
        'en', 'Faculty of Forestry'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'vf'
        ),
        'bs', 'Veterinarski fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'vf'
        ),
        'en', 'Faculty of Veterinary Medicine'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fu'
        ),
        'bs', 'Fakultet za upravu'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fu'
        ),
        'en', 'Faculty of Administration'
    )
ON CONFLICT (faculty_id, locale) DO NOTHING;

-- unsa/programs.csv (170 rows)
INSERT INTO programs
    (faculty_id, slug, level, duration_semesters, ects, has_entrance_exam, teaching_language, status, deleted)
VALUES
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu'
        ),
        'nastavnicki-odsjek', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu'
        ),
        'slikarstvo', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu'
        ),
        'kiparstvo', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu'
        ),
        'grafika', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu'
        ),
        'graficki-dizajn', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu'
        ),
        'produkt-dizajn', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu'
        ),
        'konzervacija-i-restauracija', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu'
        ),
        'odsjek-za-glumu', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu'
        ),
        'odsjek-za-produkciju-i-menadzment-u-oblasti-scenskih-umjetnosti', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu'
        ),
        'odsjek-za-reziju', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu'
        ),
        'odsjek-za-reziju-av-usmjerenje', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu'
        ),
        'odsjek-za-dramaturgiju', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'af'
        ),
        'arhitektura', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa'
        ),
        'ekonomija', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa'
        ),
        'menadzment', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa'
        ),
        'menadzment-na-engleskom-jeziku', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa'
        ),
        'poslovno-upravljanje', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa'
        ),
        'sarajevo-business-school', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf'
        ),
        'automatika-i-elektronika', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf'
        ),
        'elektroenergetika', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf'
        ),
        'racunarstvo-i-informatika', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf'
        ),
        'telekomunikacije', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf'
        ),
        'nauka-o-podacima-i-umjetna-inteligencija', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fin'
        ),
        'islamska-teologija', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fin'
        ),
        'islamska-vjeronauka-i-religijska-pedagogija', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss'
        ),
        'kriminalistika', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss'
        ),
        'kriminologija', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss'
        ),
        'sigurnosne-studije', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss'
        ),
        'upravljanje-u-kriznim-situacijama', 'integrated', 10, 300, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn'
        ),
        'medunarodni-odnosi', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn'
        ),
        'upravljanje-drzavom', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn'
        ),
        'odsjek-sociologija', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn'
        ),
        'odsjek-zurnalistika-komunikologija', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn'
        ),
        'odsjek-sigurnosne-i-mirovne-studije-180-ects', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn'
        ),
        'odsjek-socijalni-rad', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn'
        ),
        'odsjek-sigurnosne-i-mirovne-studije-240-ects', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto'
        ),
        'kinezioloska-edukacija', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto'
        ),
        'menadzment-u-sportu-sportski-turizam-i-sportska-rekreacija', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto'
        ),
        'primijenjena-kineziologija', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk'
        ),
        'cestovni-saobracaj', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk'
        ),
        'zeljeznicki-saobracaj', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk'
        ),
        'zrakoplovni-saobracaj', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk'
        ),
        'komunikacijske-tehnologije', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk'
        ),
        'postansko-logisticke-tehnologije', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk'
        ),
        'kompjuterske-i-informacijske-tehnologije', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs'
        ),
        'fizioterapija', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs'
        ),
        'laboratorijske-tehnologije', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs'
        ),
        'radioloske-tehnologije', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs'
        ),
        'sanitarno-inzinjerstvo', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs'
        ),
        'zdravstvena-njega', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs'
        ),
        'zdravstveni-nutricionizam-i-dietetika', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs'
        ),
        'babicarstvo-primaljstvo', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ffsa'
        ),
        'farmacija', 'integrated', 10, 300, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-engleski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-engleski-jezik-i-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-druga-studijska-grupa-i-engleski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-bosanski-hrvatski-i-srpski-jezik-i-knjizevnosti-naroda-bosne-i-hercegovine', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-bosanski-hrvatski-i-srpski-jezik-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-filozofija', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-filozofija-i-sociologija', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-filozofija-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-sociologija', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-sociologija-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-njemacki-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-njemacki-jezik-i-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-historija', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-historija-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-historija-umjetnosti-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-druga-studijska-grupa-i-historija-umjetnosti', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-arheologija', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-arheologija-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-knjizevnosti-naroda-bosne-i-hercegovine-i-bosanski-hrvatski-i-srpski-jezik-nastavnicki-smjer', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-knjizevnosti-naroda-bosne-i-hercegovine-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-komparativna-knjizevnost-i-informacijske-nauke-bibliotekarstvo', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-komparativna-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-informacijske-nauke-bibliotekarstvo-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-komparativna-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-arapski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-turski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-perzijski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-arapski-i-perzijski-jezik-i-knjizevnost-oba-redoslijeda', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-arapski-i-turski-jezik-i-knjizevnost-oba-redoslijeda', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-turski-i-perzijski-jezik-i-knjizevnost-oba-redoslijeda', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-arapski-jezik-i-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-turski-jezik-i-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-perzijski-jezik-i-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-pedagogija', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-pedagogija-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-specijalna-pedagogija', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-psihologija', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-francuski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-italijanski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-francuski-jezik-i-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-francuski-jezik-i-knjizevnost-i-italijanski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-italijanski-jezik-i-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-latinski-jezik-i-rimska-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-ruski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-ruski-jezik-i-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf'
        ),
        'gradevinarstvo', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf'
        ),
        'geodezija-i-geoinformatika', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'kbf'
        ),
        'filozofsko-teoloski-studij', 'integrated', 10, 300, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'masinski-proizvodni-inzinjering', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'industrijsko-inzinjerstvo-i-menadzment', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'energetika', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'procesno-i-okolinsko-inzinjerstvo', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'klimatizacija-grijanje-i-hladenje', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'tehnologije-drveta', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'motori-i-vozila', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'odbrambene-tehnologije', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'masinske-konstrukcije', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf'
        ),
        'medicina', 'integrated', 12, 360, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf'
        ),
        'medunarodni-studij-medicine', 'integrated', 12, 360, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'odsjek-za-kompoziciju', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'odsjek-za-dirigovanje', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'odsjek-za-solo-pjevanje', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'klavir', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'udaraljke', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'violina', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'viola', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'violoncelo', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'kontrabas', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'gitara', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'flauta', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'klarinet', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'horna', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'saksofon', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'truba', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'fagot', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'harmonika', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'muzikologija', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'etnomuzikologija', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'odsjek-za-muzicku-teoriju-i-pedagogiju', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf'
        ),
        'odsjek-za-predskolski-odgoj', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf'
        ),
        'odsjek-za-razrednu-nastavu', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf'
        ),
        'odsjek-za-kulturu-zivljenja-i-tehnicki-odgoj', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf'
        ),
        'odsjek-za-edukaciju-i-rehabilitaciju', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf'
        ),
        'ratarstvo-povrtlarstvo', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf'
        ),
        'vocarstvo-vinogradarstvo', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf'
        ),
        'animalna-proizvodnja', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf'
        ),
        'ekonomika-agroindustrije', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf'
        ),
        'prehrambene-tehnologije', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf'
        ),
        'nutricionizam', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pravo'
        ),
        'pravo', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'biologija-nastavnicki-smjer', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'smjer-biohemija-i-fiziologija', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'smjer-ekologija', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'smjer-genetika', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'smjer-mikrobiologija', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'fizika', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'fizika-i-informatika-u-obrazovanju', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'fizika-u-obrazovanju', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'geografija-nastavnicki-smjer', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'regionalno-i-prostorno-planiranje', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'turizam', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'zastita-zivotne-sredine', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'hemija-opsti-smjer', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'hemija-nastavnicki-smjer', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'kontrola-kvaliteta-i-zastita-okolisa', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'matematicke-i-kompjuterske-nauke-opci-smjer', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'primijenjena-matematika', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'nastavnicki-smjer-matematika', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'nastavnicki-smjer-matematika-i-informatika', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'kompjuterske-nauke', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf'
        ),
        'integrirani-studij-dentalne-medicine', 'integrated', 12, 360, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf'
        ),
        'integrirani-studij-dentalne-medicine-na-engleskom-jeziku', 'integrated', 12, 360, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf'
        ),
        'dentalna-higijena-dualni-studij', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo'
        ),
        'odsjek-sumarstvo', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo'
        ),
        'odsjek-hortikultura', 'bachelor', 6, 180, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'vf'
        ),
        'veterinarska-medicina', 'integrated', 10, 300, NULL, 'bs', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fu'
        ),
        'uprava', 'bachelor', 8, 240, NULL, 'bs', 'published', false
    )
ON CONFLICT (faculty_id, slug) DO NOTHING;

-- unsa/program_translations.csv (340 rows)
INSERT INTO program_translations
    (program_id, locale, name, content)
VALUES
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'nastavnicki-odsjek'
        ),
        'bs', 'Nastavnički odsjek', 'Studij prvog ciklusa „Nastavnički odsjek“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'nastavnicki-odsjek'
        ),
        'en', 'Art Education', 'The bachelor’s programme in Art Education lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'slikarstvo'
        ),
        'bs', 'Slikarstvo', 'Studij prvog ciklusa „Slikarstvo“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'slikarstvo'
        ),
        'en', 'Painting', 'The bachelor’s programme in Painting lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'kiparstvo'
        ),
        'bs', 'Kiparstvo', 'Studij prvog ciklusa „Kiparstvo“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'kiparstvo'
        ),
        'en', 'Sculpture', 'The bachelor’s programme in Sculpture lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'grafika'
        ),
        'bs', 'Grafika', 'Studij prvog ciklusa „Grafika“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'grafika'
        ),
        'en', 'Printmaking', 'The bachelor’s programme in Printmaking lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'graficki-dizajn'
        ),
        'bs', 'Grafički dizajn', 'Studij prvog ciklusa „Grafički dizajn“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'graficki-dizajn'
        ),
        'en', 'Graphic Design', 'The bachelor’s programme in Graphic Design lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'produkt-dizajn'
        ),
        'bs', 'Produkt dizajn', 'Studij prvog ciklusa „Produkt dizajn“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'produkt-dizajn'
        ),
        'en', 'Product Design', 'The bachelor’s programme in Product Design lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'konzervacija-i-restauracija'
        ),
        'bs', 'Konzervacija i restauracija', 'Studij prvog ciklusa „Konzervacija i restauracija“ traje 6 semestara i nosi 180 ECTS bodova. U izvođenju programa učestvuje i Prirodno-matematički fakultet.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'konzervacija-i-restauracija'
        ),
        'en', 'Conservation and Restoration', 'The bachelor’s programme in Conservation and Restoration lasts 6 semesters and carries 180 ECTS credits. The programme is offered in partnership with the Faculty of Science.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-glumu'
        ),
        'bs', 'Odsjek za glumu', 'Studij prvog ciklusa „Odsjek za glumu“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-glumu'
        ),
        'en', 'Acting', 'The bachelor’s programme in Acting lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-produkciju-i-menadzment-u-oblasti-scenskih-umjetnosti'
        ),
        'bs', 'Odsjek za produkciju i menadžment u oblasti scenskih umjetnosti', 'Studij prvog ciklusa „Odsjek za produkciju i menadžment u oblasti scenskih umjetnosti“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-produkciju-i-menadzment-u-oblasti-scenskih-umjetnosti'
        ),
        'en', 'Performing Arts Production and Management', 'The bachelor’s programme in Performing Arts Production and Management lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-reziju'
        ),
        'bs', 'Odsjek za režiju', 'Studij prvog ciklusa „Odsjek za režiju“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-reziju'
        ),
        'en', 'Directing', 'The bachelor’s programme in Directing lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-reziju-av-usmjerenje'
        ),
        'bs', 'Odsjek za režiju - AV usmjerenje', 'Studij prvog ciklusa „Odsjek za režiju - AV usmjerenje“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-reziju-av-usmjerenje'
        ),
        'en', 'Directing – Audiovisual Track', 'The bachelor’s programme in Directing – Audiovisual Track lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-dramaturgiju'
        ),
        'bs', 'Odsjek za dramaturgiju', 'Studij prvog ciklusa „Odsjek za dramaturgiju“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-dramaturgiju'
        ),
        'en', 'Dramaturgy', 'The bachelor’s programme in Dramaturgy lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'af' AND p.slug = 'arhitektura'
        ),
        'bs', 'Arhitektura', 'Studij prvog ciklusa „Arhitektura“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'af' AND p.slug = 'arhitektura'
        ),
        'en', 'Architecture', 'The bachelor’s programme in Architecture lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'ekonomija'
        ),
        'bs', 'Ekonomija', 'Studij prvog ciklusa „Ekonomija“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'ekonomija'
        ),
        'en', 'Economics', 'The bachelor’s programme in Economics lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'menadzment'
        ),
        'bs', 'Menadžment', 'Studij prvog ciklusa „Menadžment“ traje 6 semestara i nosi 180 ECTS bodova. Pored redovnog studija, dostupan je i studij na daljinu.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'menadzment'
        ),
        'en', 'Management', 'The bachelor’s programme in Management lasts 6 semesters and carries 180 ECTS credits. Students can study full time or by distance learning.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'menadzment-na-engleskom-jeziku'
        ),
        'bs', 'Finansijski menadžment i marketing menadžment (na engleskom jeziku)', 'Studij prvog ciklusa „Finansijski menadžment i marketing menadžment (na engleskom jeziku)“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'menadzment-na-engleskom-jeziku'
        ),
        'en', 'Financial Management and Marketing Management (in English)', 'The bachelor’s programme in Financial Management and Marketing Management (in English) lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'poslovno-upravljanje'
        ),
        'bs', 'Poslovno upravljanje', 'Studij prvog ciklusa „Poslovno upravljanje“ traje 6 semestara i nosi 180 ECTS bodova. Pored redovnog studija, dostupan je i studij na daljinu.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'poslovno-upravljanje'
        ),
        'en', 'Business Administration', 'The bachelor’s programme in Business Administration lasts 6 semesters and carries 180 ECTS credits. Students can study full time or by distance learning.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'sarajevo-business-school'
        ),
        'bs', 'Poslovne studije (Griffith College Dublin)', 'Studij prvog ciklusa „Poslovne studije (Griffith College Dublin)“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'sarajevo-business-school'
        ),
        'en', 'Business Studies (Griffith College Dublin)', 'The bachelor’s programme in Business Studies (Griffith College Dublin) lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'automatika-i-elektronika'
        ),
        'bs', 'Automatika i elektronika', 'Studij prvog ciklusa „Automatika i elektronika“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'automatika-i-elektronika'
        ),
        'en', 'Automatic Control and Electronics', 'The bachelor’s programme in Automatic Control and Electronics lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'elektroenergetika'
        ),
        'bs', 'Elektroenergetika', 'Studij prvog ciklusa „Elektroenergetika“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'elektroenergetika'
        ),
        'en', 'Electrical Power Engineering', 'The bachelor’s programme in Electrical Power Engineering lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'racunarstvo-i-informatika'
        ),
        'bs', 'Računarstvo i informatika', 'Studij prvog ciklusa „Računarstvo i informatika“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'racunarstvo-i-informatika'
        ),
        'en', 'Computing and Informatics', 'The bachelor’s programme in Computing and Informatics lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'telekomunikacije'
        ),
        'bs', 'Telekomunikacije', 'Studij prvog ciklusa „Telekomunikacije“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'telekomunikacije'
        ),
        'en', 'Telecommunications', 'The bachelor’s programme in Telecommunications lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'nauka-o-podacima-i-umjetna-inteligencija'
        ),
        'bs', 'Nauka o podacima i umjetna inteligencija', 'Studij prvog ciklusa „Nauka o podacima i umjetna inteligencija“ traje 6 semestara i nosi 180 ECTS bodova. Pored redovnog studija, dostupan je i studij na daljinu.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'nauka-o-podacima-i-umjetna-inteligencija'
        ),
        'en', 'Data Science and Artificial Intelligence', 'The bachelor’s programme in Data Science and Artificial Intelligence lasts 6 semesters and carries 180 ECTS credits. Students can study full time or by distance learning.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fin' AND p.slug = 'islamska-teologija'
        ),
        'bs', 'Islamska teologija', 'Studij prvog ciklusa „Islamska teologija“ traje 8 semestara i nosi 240 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fin' AND p.slug = 'islamska-teologija'
        ),
        'en', 'Islamic Theology', 'The bachelor’s programme in Islamic Theology lasts 8 semesters and carries 240 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fin' AND p.slug = 'islamska-vjeronauka-i-religijska-pedagogija'
        ),
        'bs', 'Islamska vjeronauka i religijska pedagogija', 'Studij prvog ciklusa „Islamska vjeronauka i religijska pedagogija“ traje 8 semestara i nosi 240 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fin' AND p.slug = 'islamska-vjeronauka-i-religijska-pedagogija'
        ),
        'en', 'Islamic Religious Education and Religious Pedagogy', 'The bachelor’s programme in Islamic Religious Education and Religious Pedagogy lasts 8 semesters and carries 240 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'kriminalistika'
        ),
        'bs', 'Kriminalistika', 'Studij prvog ciklusa „Kriminalistika“ traje 8 semestara i nosi 240 ECTS bodova. Pored redovnog studija, dostupan je i studij na daljinu.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'kriminalistika'
        ),
        'en', 'Criminalistics', 'The bachelor’s programme in Criminalistics lasts 8 semesters and carries 240 ECTS credits. Students can study full time or by distance learning.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'kriminologija'
        ),
        'bs', 'Kriminologija', 'Studij prvog ciklusa „Kriminologija“ traje 8 semestara i nosi 240 ECTS bodova. Pored redovnog studija, dostupan je i studij na daljinu.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'kriminologija'
        ),
        'en', 'Criminology', 'The bachelor’s programme in Criminology lasts 8 semesters and carries 240 ECTS credits. Students can study full time or by distance learning.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'sigurnosne-studije'
        ),
        'bs', 'Sigurnosne studije', 'Studij prvog ciklusa „Sigurnosne studije“ traje 8 semestara i nosi 240 ECTS bodova. Pored redovnog studija, dostupan je i studij na daljinu.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'sigurnosne-studije'
        ),
        'en', 'Security Studies', 'The bachelor’s programme in Security Studies lasts 8 semesters and carries 240 ECTS credits. Students can study full time or by distance learning.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'upravljanje-u-kriznim-situacijama'
        ),
        'bs', 'Upravljanje u kriznim situacijama', 'Integrisani studij „Upravljanje u kriznim situacijama“ traje 10 semestara i nosi 300 ECTS bodova. Pored redovnog studija, dostupan je i studij na daljinu.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'upravljanje-u-kriznim-situacijama'
        ),
        'en', 'Crisis Management', 'The integrated programme in Crisis Management lasts 10 semesters and carries 300 ECTS credits. Students can study full time or by distance learning.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'medunarodni-odnosi'
        ),
        'bs', 'Međunarodni odnosi', 'Studij prvog ciklusa „Međunarodni odnosi“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'medunarodni-odnosi'
        ),
        'en', 'International Relations', 'The bachelor’s programme in International Relations lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'upravljanje-drzavom'
        ),
        'bs', 'Upravljanje državom', 'Studij prvog ciklusa „Upravljanje državom“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'upravljanje-drzavom'
        ),
        'en', 'Governance', 'The bachelor’s programme in Governance lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sociologija'
        ),
        'bs', 'Odsjek sociologija', 'Studij prvog ciklusa „Odsjek sociologija“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sociologija'
        ),
        'en', 'Sociology', 'The bachelor’s programme in Sociology lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-zurnalistika-komunikologija'
        ),
        'bs', 'Odsjek žurnalistika / komunikologija', 'Studij prvog ciklusa „Odsjek žurnalistika / komunikologija“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-zurnalistika-komunikologija'
        ),
        'en', 'Journalism and Communication Studies', 'The bachelor’s programme in Journalism and Communication Studies lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sigurnosne-i-mirovne-studije-180-ects'
        ),
        'bs', 'Odsjek sigurnosne i mirovne studije (180 ECTS)', 'Program sigurnosnih i mirovnih studija traje 6 semestara i nosi 180 ECTS bodova. Dostupni su redovni i vanredni studij.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sigurnosne-i-mirovne-studije-180-ects'
        ),
        'en', 'Security and Peace Studies (180 ECTS)', 'The bachelor’s programme in Security and Peace Studies lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-socijalni-rad'
        ),
        'bs', 'Odsjek socijalni rad', 'Studij prvog ciklusa „Odsjek socijalni rad“ traje 8 semestara i nosi 240 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-socijalni-rad'
        ),
        'en', 'Social Work', 'The bachelor’s programme in Social Work lasts 8 semesters and carries 240 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sigurnosne-i-mirovne-studije-240-ects'
        ),
        'bs', 'Odsjek sigurnosne i mirovne studije (240 ECTS)', 'Program sigurnosnih i mirovnih studija traje 8 semestara i nosi 240 ECTS bodova. Dostupni su redovni i vanredni studij.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sigurnosne-i-mirovne-studije-240-ects'
        ),
        'en', 'Security and Peace Studies (240 ECTS)', 'The bachelor’s programme in Security and Peace Studies lasts 8 semesters and carries 240 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'kinezioloska-edukacija'
        ),
        'bs', 'Kineziološka edukacija', 'Studij prvog ciklusa „Kineziološka edukacija“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'kinezioloska-edukacija'
        ),
        'en', 'Kinesiology Education', 'The bachelor’s programme in Kinesiology Education lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'menadzment-u-sportu-sportski-turizam-i-sportska-rekreacija'
        ),
        'bs', 'Menadžment u sportu, sportski turizam i sportska rekreacija', 'Studij prvog ciklusa „Menadžment u sportu, sportski turizam i sportska rekreacija“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'menadzment-u-sportu-sportski-turizam-i-sportska-rekreacija'
        ),
        'en', 'Sports Management, Sports Tourism and Recreation', 'The bachelor’s programme in Sports Management, Sports Tourism and Recreation lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'primijenjena-kineziologija'
        ),
        'bs', 'Primijenjena kineziologija', 'Studij prvog ciklusa „Primijenjena kineziologija“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'primijenjena-kineziologija'
        ),
        'en', 'Applied Kinesiology', 'The bachelor’s programme in Applied Kinesiology lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'cestovni-saobracaj'
        ),
        'bs', 'Cestovni saobraćaj', 'Studij prvog ciklusa „Cestovni saobraćaj“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'cestovni-saobracaj'
        ),
        'en', 'Road Transport', 'The bachelor’s programme in Road Transport lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'zeljeznicki-saobracaj'
        ),
        'bs', 'Željeznički saobraćaj', 'Studij prvog ciklusa „Željeznički saobraćaj“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'zeljeznicki-saobracaj'
        ),
        'en', 'Rail Transport', 'The bachelor’s programme in Rail Transport lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'zrakoplovni-saobracaj'
        ),
        'bs', 'Zrakoplovni saobraćaj', 'Studij prvog ciklusa „Zrakoplovni saobraćaj“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'zrakoplovni-saobracaj'
        ),
        'en', 'Air Transport', 'The bachelor’s programme in Air Transport lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'komunikacijske-tehnologije'
        ),
        'bs', 'Komunikacijske tehnologije', 'Studij prvog ciklusa „Komunikacijske tehnologije“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'komunikacijske-tehnologije'
        ),
        'en', 'Communication Technologies', 'The bachelor’s programme in Communication Technologies lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'postansko-logisticke-tehnologije'
        ),
        'bs', 'Poštansko-logističke tehnologije', 'Studij prvog ciklusa „Poštansko-logističke tehnologije“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'postansko-logisticke-tehnologije'
        ),
        'en', 'Postal and Logistics Technologies', 'The bachelor’s programme in Postal and Logistics Technologies lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'kompjuterske-i-informacijske-tehnologije'
        ),
        'bs', 'Kompjuterske i informacijske tehnologije', 'Studij prvog ciklusa „Kompjuterske i informacijske tehnologije“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'kompjuterske-i-informacijske-tehnologije'
        ),
        'en', 'Computer and Information Technologies', 'The bachelor’s programme in Computer and Information Technologies lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'fizioterapija'
        ),
        'bs', 'Fizioterapija', 'Studij prvog ciklusa „Fizioterapija“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'fizioterapija'
        ),
        'en', 'Physiotherapy', 'The bachelor’s programme in Physiotherapy lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'laboratorijske-tehnologije'
        ),
        'bs', 'Laboratorijske tehnologije', 'Studij prvog ciklusa „Laboratorijske tehnologije“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'laboratorijske-tehnologije'
        ),
        'en', 'Laboratory Technologies', 'The bachelor’s programme in Laboratory Technologies lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'radioloske-tehnologije'
        ),
        'bs', 'Radiološke tehnologije', 'Studij prvog ciklusa „Radiološke tehnologije“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'radioloske-tehnologije'
        ),
        'en', 'Radiological Technologies', 'The bachelor’s programme in Radiological Technologies lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'sanitarno-inzinjerstvo'
        ),
        'bs', 'Sanitarno inžinjerstvo', 'Studij prvog ciklusa „Sanitarno inžinjerstvo“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'sanitarno-inzinjerstvo'
        ),
        'en', 'Sanitary Engineering', 'The bachelor’s programme in Sanitary Engineering lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'zdravstvena-njega'
        ),
        'bs', 'Zdravstvena njega', 'Studij prvog ciklusa „Zdravstvena njega“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'zdravstvena-njega'
        ),
        'en', 'Nursing', 'The bachelor’s programme in Nursing lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'zdravstveni-nutricionizam-i-dietetika'
        ),
        'bs', 'Zdravstveni nutricionizam i dietetika', 'Studij prvog ciklusa „Zdravstveni nutricionizam i dietetika“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'zdravstveni-nutricionizam-i-dietetika'
        ),
        'en', 'Health Nutrition and Dietetics', 'The bachelor’s programme in Health Nutrition and Dietetics lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'babicarstvo-primaljstvo'
        ),
        'bs', 'Babičarstvo/Primaljstvo', 'Studij prvog ciklusa „Babičarstvo/Primaljstvo“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'babicarstvo-primaljstvo'
        ),
        'en', 'Midwifery', 'The bachelor’s programme in Midwifery lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ffsa' AND p.slug = 'farmacija'
        ),
        'bs', 'Farmacija', 'Integrisani studij „Farmacija“ traje 10 semestara i nosi 300 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ffsa' AND p.slug = 'farmacija'
        ),
        'en', 'Pharmacy', 'The integrated programme in Pharmacy lasts 10 semesters and carries 300 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-engleski-jezik-i-knjizevnost'
        ),
        'bs', 'Jednopredmetni studij Engleski jezik i književnost', 'Jednopredmetni studij „Engleski jezik i književnost“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-engleski-jezik-i-knjizevnost'
        ),
        'en', 'Single Subject – English Language and Literature', 'The single-subject bachelor’s programme in English Language and Literature lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-engleski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Engleski jezik i književnost i druga studijska grupa', 'Dvopredmetni studij „Engleski jezik i književnost i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-engleski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – English Language and Literature and a Second Subject', 'The two-subject bachelor’s programme in English Language and Literature and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-druga-studijska-grupa-i-engleski-jezik-i-knjizevnost'
        ),
        'bs', 'Dvopredmetni studij Druga studijska grupa i Engleski jezik i književnost', 'Dvopredmetni studij „Druga studijska grupa i Engleski jezik i književnost“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-druga-studijska-grupa-i-engleski-jezik-i-knjizevnost'
        ),
        'en', 'Two Subjects – Another Subject and English Language and Literature', 'The two-subject bachelor’s programme in Another Subject and English Language and Literature lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-bosanski-hrvatski-i-srpski-jezik-i-knjizevnosti-naroda-bosne-i-hercegovine'
        ),
        'bs', 'Dvopredmetni studij Bosanski, hrvatski i srpski jezik i književnosti naroda Bosne i Hercegovine', 'Dvopredmetni studij „Bosanski, hrvatski i srpski jezik i književnosti naroda Bosne i Hercegovine“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-bosanski-hrvatski-i-srpski-jezik-i-knjizevnosti-naroda-bosne-i-hercegovine'
        ),
        'en', 'Two Subjects – Bosnian, Croatian and Serbian Languages and the Literatures of the Peoples of Bosnia and Herzegovina', 'The two-subject bachelor’s programme in Bosnian, Croatian and Serbian Languages and the Literatures of the Peoples of Bosnia and Herzegovina lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-bosanski-hrvatski-i-srpski-jezik-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Bosanski, hrvatski i srpski jezik i druga studijska grupa', 'Dvopredmetni studij „Bosanski, hrvatski i srpski jezik i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-bosanski-hrvatski-i-srpski-jezik-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – Bosnian, Croatian and Serbian Languages and a Second Subject', 'The two-subject bachelor’s programme in Bosnian, Croatian and Serbian Languages and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-filozofija'
        ),
        'bs', 'Jednopredmetni studij Filozofija', 'Jednopredmetni studij „Filozofija“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-filozofija'
        ),
        'en', 'Single Subject – Philosophy', 'The single-subject bachelor’s programme in Philosophy lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-filozofija-i-sociologija'
        ),
        'bs', 'Dvopredmetni studij Filozofija i sociologija', 'Dvopredmetni studij „Filozofija i sociologija“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-filozofija-i-sociologija'
        ),
        'en', 'Two Subjects – Philosophy and Sociology', 'The two-subject bachelor’s programme in Philosophy and Sociology lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-filozofija-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Filozofija i druga studijska grupa', 'Dvopredmetni studij „Filozofija i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-filozofija-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – Philosophy and a Second Subject', 'The two-subject bachelor’s programme in Philosophy and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-sociologija'
        ),
        'bs', 'Jednopredmetni studij Sociologija', 'Jednopredmetni studij „Sociologija“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-sociologija'
        ),
        'en', 'Single Subject – Sociology', 'The single-subject bachelor’s programme in Sociology lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-sociologija-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Sociologija i druga studijska grupa', 'Dvopredmetni studij „Sociologija i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-sociologija-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – Sociology and a Second Subject', 'The two-subject bachelor’s programme in Sociology and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-njemacki-jezik-i-knjizevnost'
        ),
        'bs', 'Jednopredmetni studij Njemački jezik i književnost', 'Jednopredmetni studij „Njemački jezik i književnost“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-njemacki-jezik-i-knjizevnost'
        ),
        'en', 'Single Subject – German Language and Literature', 'The single-subject bachelor’s programme in German Language and Literature lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-njemacki-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Njemački jezik i književnost i druga studijska grupa', 'Dvopredmetni studij „Njemački jezik i književnost i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-njemacki-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – German Language and Literature and a Second Subject', 'The two-subject bachelor’s programme in German Language and Literature and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-historija'
        ),
        'bs', 'Jednopredmetni studij Historija', 'Jednopredmetni studij „Historija“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-historija'
        ),
        'en', 'Single Subject – History', 'The single-subject bachelor’s programme in History lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-historija-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Historija i druga studijska grupa', 'Dvopredmetni studij „Historija i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-historija-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – History and a Second Subject', 'The two-subject bachelor’s programme in History and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-historija-umjetnosti-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Historija umjetnosti i druga studijska grupa', 'Dvopredmetni studij „Historija umjetnosti i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-historija-umjetnosti-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – Art History and a Second Subject', 'The two-subject bachelor’s programme in Art History and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-druga-studijska-grupa-i-historija-umjetnosti'
        ),
        'bs', 'Dvopredmetni studij Druga studijska grupa i historija umjetnosti', 'Dvopredmetni studij „Druga studijska grupa i historija umjetnosti“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-druga-studijska-grupa-i-historija-umjetnosti'
        ),
        'en', 'Two Subjects – Another Subject and Art History', 'The two-subject bachelor’s programme in Another Subject and Art History lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-arheologija'
        ),
        'bs', 'Jednopredmetni studij Arheologija', 'Jednopredmetni studij „Arheologija“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-arheologija'
        ),
        'en', 'Single Subject – Archaeology', 'The single-subject bachelor’s programme in Archaeology lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-arheologija-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Arheologija i druga studijska grupa', 'Dvopredmetni studij „Arheologija i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-arheologija-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – Archaeology and a Second Subject', 'The two-subject bachelor’s programme in Archaeology and a Second Subject lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-knjizevnosti-naroda-bosne-i-hercegovine-i-bosanski-hrvatski-i-srpski-jezik-nastavnicki-smjer'
        ),
        'bs', 'Dvopredmetni studij Književnosti naroda Bosne i Hercegovine i bosanski, hrvatski i srpski jezik – nastavnički smjer', 'Dvopredmetni studij „Književnosti naroda Bosne i Hercegovine i bosanski, hrvatski i srpski jezik – nastavnički smjer“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-knjizevnosti-naroda-bosne-i-hercegovine-i-bosanski-hrvatski-i-srpski-jezik-nastavnicki-smjer'
        ),
        'en', 'Two Subjects – Literatures of the Peoples of Bosnia and Herzegovina and Bosnian, Croatian and Serbian Languages (Teaching)', 'The two-subject bachelor’s programme in Literatures of the Peoples of Bosnia and Herzegovina and Bosnian, Croatian and Serbian Languages (Teaching) lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-knjizevnosti-naroda-bosne-i-hercegovine-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Književnosti naroda Bosne i Hercegovine i druga studijska grupa', 'Dvopredmetni studij „Književnosti naroda Bosne i Hercegovine i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-knjizevnosti-naroda-bosne-i-hercegovine-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – Literatures of the Peoples of Bosnia and Herzegovina and a Second Subject', 'The two-subject bachelor’s programme in Literatures of the Peoples of Bosnia and Herzegovina and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-komparativna-knjizevnost-i-informacijske-nauke-bibliotekarstvo'
        ),
        'bs', 'Dvopredmetni studij Komparativna književnost i informacijske nauke, bibliotekarstvo', 'Dvopredmetni studij „Komparativna književnost i informacijske nauke, bibliotekarstvo“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-komparativna-knjizevnost-i-informacijske-nauke-bibliotekarstvo'
        ),
        'en', 'Two Subjects – Comparative Literature and Information Sciences (Librarianship)', 'The two-subject bachelor’s programme in Comparative Literature and Information Sciences (Librarianship) lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-komparativna-knjizevnost-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Komparativna književnost i druga studijska grupa', 'Dvopredmetni studij „Komparativna književnost i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-komparativna-knjizevnost-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – Comparative Literature and a Second Subject', 'The two-subject bachelor’s programme in Comparative Literature and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-informacijske-nauke-bibliotekarstvo-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Informacijske nauke, bibliotekarstvo i druga studijska grupa', 'Dvopredmetni studij „Informacijske nauke, bibliotekarstvo i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-informacijske-nauke-bibliotekarstvo-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – Information Sciences (Librarianship) and a Second Subject', 'The two-subject bachelor’s programme in Information Sciences (Librarianship) and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-komparativna-knjizevnost'
        ),
        'bs', 'Jednopredmetni studij Komparativna književnost', 'Jednopredmetni studij „Komparativna književnost“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-komparativna-knjizevnost'
        ),
        'en', 'Single Subject – Comparative Literature', 'The single-subject bachelor’s programme in Comparative Literature lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-arapski-jezik-i-knjizevnost'
        ),
        'bs', 'Jednopredmetni studij Arapski jezik i književnost', 'Jednopredmetni studij „Arapski jezik i književnost“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-arapski-jezik-i-knjizevnost'
        ),
        'en', 'Single Subject – Arabic Language and Literature', 'The single-subject bachelor’s programme in Arabic Language and Literature lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-turski-jezik-i-knjizevnost'
        ),
        'bs', 'Jednopredmetni studij Turski jezik i književnost', 'Jednopredmetni studij „Turski jezik i književnost“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-turski-jezik-i-knjizevnost'
        ),
        'en', 'Single Subject – Turkish Language and Literature', 'The single-subject bachelor’s programme in Turkish Language and Literature lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-perzijski-jezik-i-knjizevnost'
        ),
        'bs', 'Jednopredmetni studij Perzijski jezik i književnost', 'Jednopredmetni studij „Perzijski jezik i književnost“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-perzijski-jezik-i-knjizevnost'
        ),
        'en', 'Single Subject – Persian Language and Literature', 'The single-subject bachelor’s programme in Persian Language and Literature lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-arapski-i-perzijski-jezik-i-knjizevnost-oba-redoslijeda'
        ),
        'bs', 'Dvopredmetni studij Arapski i perzijski jezik i književnost (oba redoslijeda)', 'Dvopredmetni studij „Arapski i perzijski jezik i književnost (oba redoslijeda)“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-arapski-i-perzijski-jezik-i-knjizevnost-oba-redoslijeda'
        ),
        'en', 'Two Subjects – Arabic and Persian Languages and Literatures (Either Order)', 'The two-subject bachelor’s programme in Arabic and Persian Languages and Literatures (Either Order) lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-arapski-i-turski-jezik-i-knjizevnost-oba-redoslijeda'
        ),
        'bs', 'Dvopredmetni studij Arapski i turski jezik i književnost (oba redoslijeda)', 'Dvopredmetni studij „Arapski i turski jezik i književnost (oba redoslijeda)“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-arapski-i-turski-jezik-i-knjizevnost-oba-redoslijeda'
        ),
        'en', 'Two Subjects – Arabic and Turkish Languages and Literatures (Either Order)', 'The two-subject bachelor’s programme in Arabic and Turkish Languages and Literatures (Either Order) lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-turski-i-perzijski-jezik-i-knjizevnost-oba-redoslijeda'
        ),
        'bs', 'Dvopredmetni studij Turski i perzijski jezik i književnost (oba redoslijeda)', 'Dvopredmetni studij „Turski i perzijski jezik i književnost (oba redoslijeda)“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-turski-i-perzijski-jezik-i-knjizevnost-oba-redoslijeda'
        ),
        'en', 'Two Subjects – Turkish and Persian Languages and Literatures (Either Order)', 'The two-subject bachelor’s programme in Turkish and Persian Languages and Literatures (Either Order) lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-arapski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Arapski jezik i književnost i druga studijska grupa', 'Dvopredmetni studij „Arapski jezik i književnost i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-arapski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – Arabic Language and Literature and a Second Subject', 'The two-subject bachelor’s programme in Arabic Language and Literature and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-turski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Turski jezik i književnost i druga studijska grupa', 'Dvopredmetni studij „Turski jezik i književnost i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-turski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – Turkish Language and Literature and a Second Subject', 'The two-subject bachelor’s programme in Turkish Language and Literature and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-perzijski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Perzijski jezik i književnost i druga studijska grupa', 'Dvopredmetni studij „Perzijski jezik i književnost i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-perzijski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – Persian Language and Literature and a Second Subject', 'The two-subject bachelor’s programme in Persian Language and Literature and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-pedagogija'
        ),
        'bs', 'Jednopredmetni studij Pedagogija', 'Jednopredmetni studij „Pedagogija“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-pedagogija'
        ),
        'en', 'Single Subject – Pedagogy', 'The single-subject bachelor’s programme in Pedagogy lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-pedagogija-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Pedagogija i druga studijska grupa', 'Dvopredmetni studij „Pedagogija i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-pedagogija-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – Pedagogy and a Second Subject', 'The two-subject bachelor’s programme in Pedagogy and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-specijalna-pedagogija'
        ),
        'bs', 'Jednopredmetni studij Specijalna pedagogija', 'Jednopredmetni studij „Specijalna pedagogija“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-specijalna-pedagogija'
        ),
        'en', 'Single Subject – Special Education', 'The single-subject bachelor’s programme in Special Education lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-psihologija'
        ),
        'bs', 'Jednopredmetni studij Psihologija', 'Jednopredmetni studij „Psihologija“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-psihologija'
        ),
        'en', 'Single Subject – Psychology', 'The single-subject bachelor’s programme in Psychology lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-francuski-jezik-i-knjizevnost'
        ),
        'bs', 'Jednopredmetni studij Francuski jezik i književnost', 'Jednopredmetni studij „Francuski jezik i književnost“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-francuski-jezik-i-knjizevnost'
        ),
        'en', 'Single Subject – French Language and Literature', 'The single-subject bachelor’s programme in French Language and Literature lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-italijanski-jezik-i-knjizevnost'
        ),
        'bs', 'Jednopredmetni studij Italijanski jezik i književnost', 'Jednopredmetni studij „Italijanski jezik i književnost“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-italijanski-jezik-i-knjizevnost'
        ),
        'en', 'Single Subject – Italian Language and Literature', 'The single-subject bachelor’s programme in Italian Language and Literature lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-francuski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Francuski jezik i književnost i druga studijska grupa', 'Dvopredmetni studij „Francuski jezik i književnost i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-francuski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – French Language and Literature and a Second Subject', 'The two-subject bachelor’s programme in French Language and Literature and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-francuski-jezik-i-knjizevnost-i-italijanski-jezik-i-knjizevnost'
        ),
        'bs', 'Dvopredmetni studij Francuski jezik i književnost i italijanski jezik i književnost', 'Dvopredmetni studij „Francuski jezik i književnost i italijanski jezik i književnost“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-francuski-jezik-i-knjizevnost-i-italijanski-jezik-i-knjizevnost'
        ),
        'en', 'Two Subjects – French and Italian Languages and Literatures', 'The two-subject bachelor’s programme in French and Italian Languages and Literatures lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-italijanski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Italijanski jezik i književnost i druga studijska grupa', 'Dvopredmetni studij „Italijanski jezik i književnost i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-italijanski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – Italian Language and Literature and a Second Subject', 'The two-subject bachelor’s programme in Italian Language and Literature and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-latinski-jezik-i-rimska-knjizevnost-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Latinski jezik i rimska književnost i druga studijska grupa', 'Dvopredmetni studij „Latinski jezik i rimska književnost i druga studijska grupa“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-latinski-jezik-i-rimska-knjizevnost-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – Latin Language and Roman Literature and a Second Subject', 'The two-subject bachelor’s programme in Latin Language and Roman Literature and a Second Subject lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-ruski-jezik-i-knjizevnost'
        ),
        'bs', 'Jednopredmetni studij Ruski jezik i književnost', 'Jednopredmetni studij „Ruski jezik i književnost“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-ruski-jezik-i-knjizevnost'
        ),
        'en', 'Single Subject – Russian Language and Literature', 'The single-subject bachelor’s programme in Russian Language and Literature lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-ruski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        'bs', 'Dvopredmetni studij Ruski jezik i književnost i druga studijska grupa (sve studijske grupe izuzev Psihologije, Specijalne pedagogije i Sociologije i etnologije)', 'Dvopredmetni studij „Ruski jezik i književnost i druga studijska grupa (sve studijske grupe izuzev Psihologije, Specijalne pedagogije i Sociologije i etnologije)“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-ruski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        'en', 'Two Subjects – Russian Language and Literature and a Second Subject (Excluding Psychology, Special Education, and Sociology and Ethnology)', 'The two-subject bachelor’s programme in Russian Language and Literature and a Second Subject (Excluding Psychology, Special Education, and Sociology and Ethnology) lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf' AND p.slug = 'gradevinarstvo'
        ),
        'bs', 'Građevinarstvo', 'Studij prvog ciklusa „Građevinarstvo“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf' AND p.slug = 'gradevinarstvo'
        ),
        'en', 'Civil Engineering', 'The bachelor’s programme in Civil Engineering lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf' AND p.slug = 'geodezija-i-geoinformatika'
        ),
        'bs', 'Geodezija i geoinformatika', 'Studij prvog ciklusa „Geodezija i geoinformatika“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf' AND p.slug = 'geodezija-i-geoinformatika'
        ),
        'en', 'Geodesy and Geoinformatics', 'The bachelor’s programme in Geodesy and Geoinformatics lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'kbf' AND p.slug = 'filozofsko-teoloski-studij'
        ),
        'bs', 'Filozofsko-teološki studij', 'Integrisani studij „Filozofsko-teološki studij“ traje 10 semestara i nosi 300 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'kbf' AND p.slug = 'filozofsko-teoloski-studij'
        ),
        'en', 'Philosophy and Theology', 'The integrated programme in Philosophy and Theology lasts 10 semesters and carries 300 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'masinski-proizvodni-inzinjering'
        ),
        'bs', 'Mašinski proizvodni inžinjering', 'Studij prvog ciklusa „Mašinski proizvodni inžinjering“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'masinski-proizvodni-inzinjering'
        ),
        'en', 'Manufacturing Engineering', 'The bachelor’s programme in Manufacturing Engineering lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'industrijsko-inzinjerstvo-i-menadzment'
        ),
        'bs', 'Industrijsko inžinjerstvo i menadžment', 'Studij prvog ciklusa „Industrijsko inžinjerstvo i menadžment“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'industrijsko-inzinjerstvo-i-menadzment'
        ),
        'en', 'Industrial Engineering and Management', 'The bachelor’s programme in Industrial Engineering and Management lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'energetika'
        ),
        'bs', 'Energetika', 'Studij prvog ciklusa „Energetika“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'energetika'
        ),
        'en', 'Energy Engineering', 'The bachelor’s programme in Energy Engineering lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'procesno-i-okolinsko-inzinjerstvo'
        ),
        'bs', 'Procesno i okolinsko inžinjerstvo', 'Studij prvog ciklusa „Procesno i okolinsko inžinjerstvo“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'procesno-i-okolinsko-inzinjerstvo'
        ),
        'en', 'Process and Environmental Engineering', 'The bachelor’s programme in Process and Environmental Engineering lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'klimatizacija-grijanje-i-hladenje'
        ),
        'bs', 'Klimatizacija, grijanje i hlađenje', 'Studij prvog ciklusa „Klimatizacija, grijanje i hlađenje“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'klimatizacija-grijanje-i-hladenje'
        ),
        'en', 'Air Conditioning, Heating and Refrigeration', 'The bachelor’s programme in Air Conditioning, Heating and Refrigeration lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'tehnologije-drveta'
        ),
        'bs', 'Tehnologije drveta', 'Studij prvog ciklusa „Tehnologije drveta“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'tehnologije-drveta'
        ),
        'en', 'Wood Technology', 'The bachelor’s programme in Wood Technology lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'motori-i-vozila'
        ),
        'bs', 'Motori i vozila', 'Studij prvog ciklusa „Motori i vozila“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'motori-i-vozila'
        ),
        'en', 'Engines and Vehicles', 'The bachelor’s programme in Engines and Vehicles lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'odbrambene-tehnologije'
        ),
        'bs', 'Odbrambene tehnologije', 'Studij prvog ciklusa „Odbrambene tehnologije“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'odbrambene-tehnologije'
        ),
        'en', 'Defence Technologies', 'The bachelor’s programme in Defence Technologies lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'masinske-konstrukcije'
        ),
        'bs', 'Mašinske konstrukcije', 'Studij prvog ciklusa „Mašinske konstrukcije“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'masinske-konstrukcije'
        ),
        'en', 'Mechanical Design', 'The bachelor’s programme in Mechanical Design lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf' AND p.slug = 'medicina'
        ),
        'bs', 'Medicina', 'Integrisani studij „Medicina“ traje 12 semestara i nosi 360 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf' AND p.slug = 'medicina'
        ),
        'en', 'Medicine', 'The integrated programme in Medicine lasts 12 semesters and carries 360 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf' AND p.slug = 'medunarodni-studij-medicine'
        ),
        'bs', 'Međunarodni studij medicine', 'Međunarodni integrisani studij medicine traje 12 semestara i nosi 360 ECTS bodova. Svih 30 mjesta dostupno je kandidatima bez obzira na državljanstvo.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf' AND p.slug = 'medunarodni-studij-medicine'
        ),
        'en', 'International Medical Degree Program', 'The International Medical Degree Program spans 12 semesters and carries 360 ECTS credits. Applicants of all nationalities share the 30 places.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-kompoziciju'
        ),
        'bs', 'Odsjek za kompoziciju', 'Studij prvog ciklusa „Odsjek za kompoziciju“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-kompoziciju'
        ),
        'en', 'Composition', 'The bachelor’s programme in Composition lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-dirigovanje'
        ),
        'bs', 'Odsjek za dirigovanje', 'Studij prvog ciklusa „Odsjek za dirigovanje“ traje 8 semestara i nosi 240 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-dirigovanje'
        ),
        'en', 'Conducting', 'The bachelor’s programme in Conducting lasts 8 semesters and carries 240 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-solo-pjevanje'
        ),
        'bs', 'Odsjek za solo pjevanje', 'Studij prvog ciklusa „Odsjek za solo pjevanje“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-solo-pjevanje'
        ),
        'en', 'Solo Singing', 'The bachelor’s programme in Solo Singing lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'klavir'
        ),
        'bs', 'Klavir', 'Studij prvog ciklusa „Klavir“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'klavir'
        ),
        'en', 'Piano', 'The bachelor’s programme in Piano lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'udaraljke'
        ),
        'bs', 'Udaraljke', 'Studij prvog ciklusa „Udaraljke“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'udaraljke'
        ),
        'en', 'Percussion', 'The bachelor’s programme in Percussion lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'violina'
        ),
        'bs', 'Violina', 'Studij prvog ciklusa „Violina“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'violina'
        ),
        'en', 'Violin', 'The bachelor’s programme in Violin lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'viola'
        ),
        'bs', 'Viola', 'Studij prvog ciklusa „Viola“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'viola'
        ),
        'en', 'Viola', 'The bachelor’s programme in Viola lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'violoncelo'
        ),
        'bs', 'Violončelo', 'Studij prvog ciklusa „Violončelo“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'violoncelo'
        ),
        'en', 'Cello', 'The bachelor’s programme in Cello lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'kontrabas'
        ),
        'bs', 'Kontrabas', 'Studij prvog ciklusa „Kontrabas“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'kontrabas'
        ),
        'en', 'Double Bass', 'The bachelor’s programme in Double Bass lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'gitara'
        ),
        'bs', 'Gitara', 'Studij prvog ciklusa „Gitara“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'gitara'
        ),
        'en', 'Guitar', 'The bachelor’s programme in Guitar lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'flauta'
        ),
        'bs', 'Flauta', 'Studij prvog ciklusa „Flauta“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'flauta'
        ),
        'en', 'Flute', 'The bachelor’s programme in Flute lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'klarinet'
        ),
        'bs', 'Klarinet', 'Studij prvog ciklusa „Klarinet“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'klarinet'
        ),
        'en', 'Clarinet', 'The bachelor’s programme in Clarinet lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'horna'
        ),
        'bs', 'Horna', 'Studij prvog ciklusa „Horna“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'horna'
        ),
        'en', 'French Horn', 'The bachelor’s programme in French Horn lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'saksofon'
        ),
        'bs', 'Saksofon', 'Studij prvog ciklusa „Saksofon“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'saksofon'
        ),
        'en', 'Saxophone', 'The bachelor’s programme in Saxophone lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'truba'
        ),
        'bs', 'Truba', 'Studij prvog ciklusa „Truba“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'truba'
        ),
        'en', 'Trumpet', 'The bachelor’s programme in Trumpet lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'fagot'
        ),
        'bs', 'Fagot', 'Studij prvog ciklusa „Fagot“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'fagot'
        ),
        'en', 'Bassoon', 'The bachelor’s programme in Bassoon lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'harmonika'
        ),
        'bs', 'Harmonika', 'Studij prvog ciklusa „Harmonika“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'harmonika'
        ),
        'en', 'Accordion', 'The bachelor’s programme in Accordion lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'muzikologija'
        ),
        'bs', 'Muzikologija', 'Studij prvog ciklusa „Muzikologija“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'muzikologija'
        ),
        'en', 'Musicology', 'The bachelor’s programme in Musicology lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'etnomuzikologija'
        ),
        'bs', 'Etnomuzikologija', 'Studij prvog ciklusa „Etnomuzikologija“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'etnomuzikologija'
        ),
        'en', 'Ethnomusicology', 'The bachelor’s programme in Ethnomusicology lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-muzicku-teoriju-i-pedagogiju'
        ),
        'bs', 'Odsjek za muzičku teoriju i pedagogiju', 'Studij prvog ciklusa „Odsjek za muzičku teoriju i pedagogiju“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-muzicku-teoriju-i-pedagogiju'
        ),
        'en', 'Music Theory and Pedagogy', 'The bachelor’s programme in Music Theory and Pedagogy lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-predskolski-odgoj'
        ),
        'bs', 'Odsjek za predškolski odgoj', 'Studij prvog ciklusa „Odsjek za predškolski odgoj“ traje 8 semestara i nosi 240 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-predskolski-odgoj'
        ),
        'en', 'Preschool Education', 'The bachelor’s programme in Preschool Education lasts 8 semesters and carries 240 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-razrednu-nastavu'
        ),
        'bs', 'Odsjek za razrednu nastavu', 'Studij prvog ciklusa „Odsjek za razrednu nastavu“ traje 8 semestara i nosi 240 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-razrednu-nastavu'
        ),
        'en', 'Primary Education', 'The bachelor’s programme in Primary Education lasts 8 semesters and carries 240 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-kulturu-zivljenja-i-tehnicki-odgoj'
        ),
        'bs', 'Odsjek za kulturu življenja i tehnički odgoj', 'Studij prvog ciklusa „Odsjek za kulturu življenja i tehnički odgoj“ traje 8 semestara i nosi 240 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-kulturu-zivljenja-i-tehnicki-odgoj'
        ),
        'en', 'Life Skills and Technical Education', 'The bachelor’s programme in Life Skills and Technical Education lasts 8 semesters and carries 240 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-edukaciju-i-rehabilitaciju'
        ),
        'bs', 'Odsjek za edukaciju i rehabilitaciju', 'Studij prvog ciklusa „Odsjek za edukaciju i rehabilitaciju“ traje 8 semestara i nosi 240 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-edukaciju-i-rehabilitaciju'
        ),
        'en', 'Education and Rehabilitation', 'The bachelor’s programme in Education and Rehabilitation lasts 8 semesters and carries 240 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'ratarstvo-povrtlarstvo'
        ),
        'bs', 'Ratarstvo-povrtlarstvo', 'Studij prvog ciklusa „Ratarstvo-povrtlarstvo“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'ratarstvo-povrtlarstvo'
        ),
        'en', 'Field and Vegetable Crops', 'The bachelor’s programme in Field and Vegetable Crops lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'vocarstvo-vinogradarstvo'
        ),
        'bs', 'Voćarstvo-vinogradarstvo', 'Studij prvog ciklusa „Voćarstvo-vinogradarstvo“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'vocarstvo-vinogradarstvo'
        ),
        'en', 'Fruit Growing and Viticulture', 'The bachelor’s programme in Fruit Growing and Viticulture lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'animalna-proizvodnja'
        ),
        'bs', 'Animalna proizvodnja', 'Studij prvog ciklusa „Animalna proizvodnja“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'animalna-proizvodnja'
        ),
        'en', 'Animal Production', 'The bachelor’s programme in Animal Production lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'ekonomika-agroindustrije'
        ),
        'bs', 'Ekonomika agroindustrije', 'Studij prvog ciklusa „Ekonomika agroindustrije“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'ekonomika-agroindustrije'
        ),
        'en', 'Agribusiness Economics', 'The bachelor’s programme in Agribusiness Economics lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'prehrambene-tehnologije'
        ),
        'bs', 'Prehrambene tehnologije', 'Studij prvog ciklusa „Prehrambene tehnologije“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'prehrambene-tehnologije'
        ),
        'en', 'Food Technology', 'The bachelor’s programme in Food Technology lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'nutricionizam'
        ),
        'bs', 'Nutricionizam', 'Studij prvog ciklusa „Nutricionizam“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'nutricionizam'
        ),
        'en', 'Nutrition', 'The bachelor’s programme in Nutrition lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pravo' AND p.slug = 'pravo'
        ),
        'bs', 'Pravo', 'Studij prvog ciklusa „Pravo“ traje 8 semestara i nosi 240 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pravo' AND p.slug = 'pravo'
        ),
        'en', 'Law', 'The bachelor’s programme in Law lasts 8 semesters and carries 240 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'biologija-nastavnicki-smjer'
        ),
        'bs', 'Biologija – nastavnički smjer', 'Studij prvog ciklusa „Biologija – nastavnički smjer“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'biologija-nastavnicki-smjer'
        ),
        'en', 'Biology – Teaching', 'The bachelor’s programme in Biology Education lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-biohemija-i-fiziologija'
        ),
        'bs', 'Smjer biohemija i fiziologija', 'Studij prvog ciklusa „Smjer biohemija i fiziologija“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-biohemija-i-fiziologija'
        ),
        'en', 'Biology – Biochemistry and Physiology', 'The bachelor’s programme in Biology with a focus on Biochemistry and Physiology lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-ekologija'
        ),
        'bs', 'Smjer ekologija', 'Studij prvog ciklusa „Smjer ekologija“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-ekologija'
        ),
        'en', 'Biology – Ecology', 'The bachelor’s programme in Biology with a focus on Ecology lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-genetika'
        ),
        'bs', 'Smjer genetika', 'Studij prvog ciklusa „Smjer genetika“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-genetika'
        ),
        'en', 'Biology – Genetics', 'The bachelor’s programme in Biology with a focus on Genetics lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-mikrobiologija'
        ),
        'bs', 'Smjer mikrobiologija', 'Studij prvog ciklusa „Smjer mikrobiologija“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-mikrobiologija'
        ),
        'en', 'Biology – Microbiology', 'The bachelor’s programme in Biology with a focus on Microbiology lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika'
        ),
        'bs', 'Fizika', 'Studij prvog ciklusa „Fizika“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika'
        ),
        'en', 'Physics', 'The bachelor’s programme in Physics lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika-i-informatika-u-obrazovanju'
        ),
        'bs', 'Fizika i informatika u obrazovanju', 'Studij prvog ciklusa „Fizika i informatika u obrazovanju“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika-i-informatika-u-obrazovanju'
        ),
        'en', 'Physics and Computer Science Education', 'The bachelor’s programme in Physics and Computer Science Education lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika-u-obrazovanju'
        ),
        'bs', 'Fizika u obrazovanju', 'Studij prvog ciklusa „Fizika u obrazovanju“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika-u-obrazovanju'
        ),
        'en', 'Physics Education', 'The bachelor’s programme in Physics Education lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'geografija-nastavnicki-smjer'
        ),
        'bs', 'Geografija – nastavnički smjer', 'Studij prvog ciklusa „Geografija – nastavnički smjer“ traje 8 semestara i nosi 240 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'geografija-nastavnicki-smjer'
        ),
        'en', 'Geography – Teaching', 'The bachelor’s programme in Geography Education lasts 8 semesters and carries 240 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'regionalno-i-prostorno-planiranje'
        ),
        'bs', 'Regionalno i prostorno planiranje', 'Studij prvog ciklusa „Regionalno i prostorno planiranje“ traje 8 semestara i nosi 240 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'regionalno-i-prostorno-planiranje'
        ),
        'en', 'Regional and Spatial Planning', 'The bachelor’s programme in Regional and Spatial Planning lasts 8 semesters and carries 240 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'turizam'
        ),
        'bs', 'Turizam', 'Studij prvog ciklusa „Turizam“ traje 8 semestara i nosi 240 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'turizam'
        ),
        'en', 'Tourism', 'The bachelor’s programme in Tourism lasts 8 semesters and carries 240 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'zastita-zivotne-sredine'
        ),
        'bs', 'Zaštita životne sredine', 'Studij prvog ciklusa „Zaštita životne sredine“ traje 8 semestara i nosi 240 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'zastita-zivotne-sredine'
        ),
        'en', 'Environmental Protection', 'The bachelor’s programme in Environmental Protection lasts 8 semesters and carries 240 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'hemija-opsti-smjer'
        ),
        'bs', 'Hemija – opšti smjer', 'Studij prvog ciklusa „Hemija – opšti smjer“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'hemija-opsti-smjer'
        ),
        'en', 'Chemistry – General Track', 'The bachelor’s programme in Chemistry (general track) lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'hemija-nastavnicki-smjer'
        ),
        'bs', 'Hemija – nastavnički smjer', 'Studij prvog ciklusa „Hemija – nastavnički smjer“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'hemija-nastavnicki-smjer'
        ),
        'en', 'Chemistry – Teaching', 'The bachelor’s programme in Chemistry Education lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'kontrola-kvaliteta-i-zastita-okolisa'
        ),
        'bs', 'Kontrola kvaliteta i zaštita okoliša', 'Studij prvog ciklusa „Kontrola kvaliteta i zaštita okoliša“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'kontrola-kvaliteta-i-zastita-okolisa'
        ),
        'en', 'Quality Control and Environmental Protection', 'The bachelor’s programme in Quality Control and Environmental Protection lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'matematicke-i-kompjuterske-nauke-opci-smjer'
        ),
        'bs', 'Matematičke i kompjuterske nauke – opći smjer', 'Studij prvog ciklusa „Matematičke i kompjuterske nauke – opći smjer“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'matematicke-i-kompjuterske-nauke-opci-smjer'
        ),
        'en', 'Mathematics and Computer Science – General Track', 'The bachelor’s programme in Mathematics and Computer Science (general track) lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'primijenjena-matematika'
        ),
        'bs', 'Primijenjena matematika', 'Studij prvog ciklusa „Primijenjena matematika“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'primijenjena-matematika'
        ),
        'en', 'Applied Mathematics', 'The bachelor’s programme in Applied Mathematics lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'nastavnicki-smjer-matematika'
        ),
        'bs', 'Nastavnički smjer (Matematika)', 'Studij prvog ciklusa „Nastavnički smjer (Matematika)“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'nastavnicki-smjer-matematika'
        ),
        'en', 'Mathematics Education', 'The bachelor’s programme in Mathematics Education lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'nastavnicki-smjer-matematika-i-informatika'
        ),
        'bs', 'Nastavnički smjer (Matematika i informatika)', 'Studij prvog ciklusa „Nastavnički smjer (Matematika i informatika)“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'nastavnicki-smjer-matematika-i-informatika'
        ),
        'en', 'Mathematics and Computer Science Education', 'The bachelor’s programme in Mathematics and Computer Science Education lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'kompjuterske-nauke'
        ),
        'bs', 'Kompjuterske nauke', 'Studij prvog ciklusa „Kompjuterske nauke“ traje 6 semestara i nosi 180 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'kompjuterske-nauke'
        ),
        'en', 'Computer Science', 'The bachelor’s programme in Computer Science lasts 6 semesters and carries 180 ECTS credits. Both full-time and part-time study are available.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'integrirani-studij-dentalne-medicine'
        ),
        'bs', 'Integrirani studij dentalne medicine', 'Integrisani studij dentalne medicine traje 12 semestara i nosi 360 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'integrirani-studij-dentalne-medicine'
        ),
        'en', 'Integrated Dental Medicine', 'The integrated programme in Dental Medicine lasts 12 semesters and carries 360 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'integrirani-studij-dentalne-medicine-na-engleskom-jeziku'
        ),
        'bs', 'Integrirani studij dentalne medicine na engleskom jeziku', 'Integrisani studij dentalne medicine na engleskom jeziku traje 12 semestara i nosi 360 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'integrirani-studij-dentalne-medicine-na-engleskom-jeziku'
        ),
        'en', 'Integrated Dental Medicine in English', 'The integrated programme in Dental Medicine in English lasts 12 semesters and carries 360 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'dentalna-higijena-dualni-studij'
        ),
        'bs', 'Dentalna higijena (dualni studij)', 'Studij prvog ciklusa „Dentalna higijena (dualni studij)“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'dentalna-higijena-dualni-studij'
        ),
        'en', 'Dental Hygiene (Dual Study Programme)', 'The bachelor’s programme in Dental Hygiene (Dual Study Programme) lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo' AND p.slug = 'odsjek-sumarstvo'
        ),
        'bs', 'Odsjek Šumarstvo', 'Studij prvog ciklusa „Odsjek Šumarstvo“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo' AND p.slug = 'odsjek-sumarstvo'
        ),
        'en', 'Forestry', 'The bachelor’s programme in Forestry lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo' AND p.slug = 'odsjek-hortikultura'
        ),
        'bs', 'Odsjek Hortikultura', 'Studij prvog ciklusa „Odsjek Hortikultura“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo' AND p.slug = 'odsjek-hortikultura'
        ),
        'en', 'Horticulture', 'The bachelor’s programme in Horticulture lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'vf' AND p.slug = 'veterinarska-medicina'
        ),
        'bs', 'Veterinarska medicina', 'Integrisani studij „Veterinarska medicina“ traje 10 semestara i nosi 300 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'vf' AND p.slug = 'veterinarska-medicina'
        ),
        'en', 'Veterinary Medicine', 'The integrated programme in Veterinary Medicine lasts 10 semesters and carries 300 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fu' AND p.slug = 'uprava'
        ),
        'bs', 'Uprava', 'Studij prvog ciklusa „Uprava“ traje 8 semestara i nosi 240 ECTS bodova. Studij se može pohađati redovno ili vanredno.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fu' AND p.slug = 'uprava'
        ),
        'en', 'Public Administration', 'The bachelor’s programme in Public Administration lasts 8 semesters and carries 240 ECTS credits. Both full-time and part-time study are available.'
    )
ON CONFLICT (program_id, locale) DO NOTHING;

-- unsa/program_offerings.csv (582 rows)
INSERT INTO program_offerings
    (program_id, academic_year_start, study_mode, funding_type, quota, annual_tuition_domestic_bam, annual_tuition_foreign_bam, updated_by)
VALUES
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'nastavnicki-odsjek'
        ),
        2026, 'full_time', 'budget', 7, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'nastavnicki-odsjek'
        ),
        2026, 'full_time', 'self_funded', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'nastavnicki-odsjek'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'nastavnicki-odsjek'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'slikarstvo'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'slikarstvo'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'slikarstvo'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'slikarstvo'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'kiparstvo'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'kiparstvo'
        ),
        2026, 'full_time', 'self_funded', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'kiparstvo'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'kiparstvo'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'grafika'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'grafika'
        ),
        2026, 'full_time', 'self_funded', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'grafika'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'grafika'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'graficki-dizajn'
        ),
        2026, 'full_time', 'budget', 7, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'graficki-dizajn'
        ),
        2026, 'full_time', 'self_funded', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'graficki-dizajn'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'graficki-dizajn'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'produkt-dizajn'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'produkt-dizajn'
        ),
        2026, 'full_time', 'self_funded', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'produkt-dizajn'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'produkt-dizajn'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'konzervacija-i-restauracija'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'konzervacija-i-restauracija'
        ),
        2026, 'full_time', 'self_funded', 3, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'konzervacija-i-restauracija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu' AND p.slug = 'konzervacija-i-restauracija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-glumu'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-glumu'
        ),
        2026, 'full_time', 'self_funded', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-glumu'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-glumu'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-produkciju-i-menadzment-u-oblasti-scenskih-umjetnosti'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-produkciju-i-menadzment-u-oblasti-scenskih-umjetnosti'
        ),
        2026, 'full_time', 'self_funded', 3, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-produkciju-i-menadzment-u-oblasti-scenskih-umjetnosti'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-produkciju-i-menadzment-u-oblasti-scenskih-umjetnosti'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-reziju'
        ),
        2026, 'full_time', 'budget', 6, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-reziju'
        ),
        2026, 'full_time', 'self_funded', 3, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-reziju'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-reziju'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-reziju-av-usmjerenje'
        ),
        2026, 'full_time', 'budget', 8, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-reziju-av-usmjerenje'
        ),
        2026, 'full_time', 'self_funded', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-reziju-av-usmjerenje'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-reziju-av-usmjerenje'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-dramaturgiju'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-dramaturgiju'
        ),
        2026, 'full_time', 'self_funded', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-dramaturgiju'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu' AND p.slug = 'odsjek-za-dramaturgiju'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'af' AND p.slug = 'arhitektura'
        ),
        2026, 'full_time', 'budget', 50, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'af' AND p.slug = 'arhitektura'
        ),
        2026, 'full_time', 'self_funded', 50, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'af' AND p.slug = 'arhitektura'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'af' AND p.slug = 'arhitektura'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'ekonomija'
        ),
        2026, 'full_time', 'budget', 30, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'ekonomija'
        ),
        2026, 'full_time', 'self_funded', 20, 1000.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'ekonomija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'ekonomija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'menadzment'
        ),
        2026, 'full_time', 'budget', 30, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'menadzment'
        ),
        2026, 'full_time', 'self_funded', 170, 1000.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'menadzment'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'menadzment'
        ),
        2026, 'distance', 'self_funded', 70, 1000.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'menadzment-na-engleskom-jeziku'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'menadzment-na-engleskom-jeziku'
        ),
        2026, 'full_time', 'self_funded', 80, 2400.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'menadzment-na-engleskom-jeziku'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'menadzment-na-engleskom-jeziku'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'poslovno-upravljanje'
        ),
        2026, 'full_time', 'budget', 30, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'poslovno-upravljanje'
        ),
        2026, 'full_time', 'self_funded', 120, 1000.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'poslovno-upravljanje'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'poslovno-upravljanje'
        ),
        2026, 'distance', 'self_funded', 70, 1000.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'sarajevo-business-school'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'sarajevo-business-school'
        ),
        2026, 'full_time', 'self_funded', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'sarajevo-business-school'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'sarajevo-business-school'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'automatika-i-elektronika'
        ),
        2026, 'full_time', 'budget', 85, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'automatika-i-elektronika'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'automatika-i-elektronika'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'automatika-i-elektronika'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'elektroenergetika'
        ),
        2026, 'full_time', 'budget', 77, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'elektroenergetika'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'elektroenergetika'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'elektroenergetika'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'racunarstvo-i-informatika'
        ),
        2026, 'full_time', 'budget', 150, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'racunarstvo-i-informatika'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'racunarstvo-i-informatika'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'racunarstvo-i-informatika'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'telekomunikacije'
        ),
        2026, 'full_time', 'budget', 63, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'telekomunikacije'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'telekomunikacije'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'telekomunikacije'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'nauka-o-podacima-i-umjetna-inteligencija'
        ),
        2026, 'full_time', 'budget', 33, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'nauka-o-podacima-i-umjetna-inteligencija'
        ),
        2026, 'full_time', 'self_funded', 50, 3000.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'nauka-o-podacima-i-umjetna-inteligencija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'nauka-o-podacima-i-umjetna-inteligencija'
        ),
        2026, 'distance', 'self_funded', 50, 3000.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fin' AND p.slug = 'islamska-teologija'
        ),
        2026, 'full_time', 'budget', 35, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fin' AND p.slug = 'islamska-teologija'
        ),
        2026, 'full_time', 'self_funded', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fin' AND p.slug = 'islamska-teologija'
        ),
        2026, 'part_time', 'self_funded', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fin' AND p.slug = 'islamska-vjeronauka-i-religijska-pedagogija'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fin' AND p.slug = 'islamska-vjeronauka-i-religijska-pedagogija'
        ),
        2026, 'full_time', 'self_funded', 3, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fin' AND p.slug = 'islamska-vjeronauka-i-religijska-pedagogija'
        ),
        2026, 'part_time', 'self_funded', 8, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'kriminalistika'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'kriminalistika'
        ),
        2026, 'full_time', 'self_funded', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'kriminalistika'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'kriminalistika'
        ),
        2026, 'distance', 'self_funded', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'kriminologija'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'kriminologija'
        ),
        2026, 'full_time', 'self_funded', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'kriminologija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'kriminologija'
        ),
        2026, 'distance', 'self_funded', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'sigurnosne-studije'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'sigurnosne-studije'
        ),
        2026, 'full_time', 'self_funded', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'sigurnosne-studije'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'sigurnosne-studije'
        ),
        2026, 'distance', 'self_funded', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'upravljanje-u-kriznim-situacijama'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'upravljanje-u-kriznim-situacijama'
        ),
        2026, 'full_time', 'self_funded', 8, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'upravljanje-u-kriznim-situacijama'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss' AND p.slug = 'upravljanje-u-kriznim-situacijama'
        ),
        2026, 'distance', 'self_funded', 8, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'medunarodni-odnosi'
        ),
        2026, 'full_time', 'budget', 25, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'medunarodni-odnosi'
        ),
        2026, 'full_time', 'self_funded', 10, 1000.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'medunarodni-odnosi'
        ),
        2026, 'part_time', 'self_funded', 10, 800.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'medunarodni-odnosi'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'upravljanje-drzavom'
        ),
        2026, 'full_time', 'budget', 25, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'upravljanje-drzavom'
        ),
        2026, 'full_time', 'self_funded', 2, 1000.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'upravljanje-drzavom'
        ),
        2026, 'part_time', 'self_funded', 10, 800.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'upravljanje-drzavom'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sociologija'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sociologija'
        ),
        2026, 'full_time', 'self_funded', 2, 1000.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sociologija'
        ),
        2026, 'part_time', 'self_funded', 5, 800.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sociologija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-zurnalistika-komunikologija'
        ),
        2026, 'full_time', 'budget', 25, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-zurnalistika-komunikologija'
        ),
        2026, 'full_time', 'self_funded', 20, 1000.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-zurnalistika-komunikologija'
        ),
        2026, 'part_time', 'self_funded', 20, 800.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-zurnalistika-komunikologija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sigurnosne-i-mirovne-studije-180-ects'
        ),
        2026, 'full_time', 'budget', 25, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sigurnosne-i-mirovne-studije-180-ects'
        ),
        2026, 'full_time', 'self_funded', 15, 1000.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sigurnosne-i-mirovne-studije-180-ects'
        ),
        2026, 'part_time', 'self_funded', 20, 800.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sigurnosne-i-mirovne-studije-180-ects'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-socijalni-rad'
        ),
        2026, 'full_time', 'budget', 25, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-socijalni-rad'
        ),
        2026, 'full_time', 'self_funded', 15, 1000.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-socijalni-rad'
        ),
        2026, 'part_time', 'self_funded', 15, 800.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-socijalni-rad'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sigurnosne-i-mirovne-studije-240-ects'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sigurnosne-i-mirovne-studije-240-ects'
        ),
        2026, 'full_time', 'self_funded', 2, 1000.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sigurnosne-i-mirovne-studije-240-ects'
        ),
        2026, 'part_time', 'self_funded', 15, 800.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn' AND p.slug = 'odsjek-sigurnosne-i-mirovne-studije-240-ects'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'kinezioloska-edukacija'
        ),
        2026, 'full_time', 'budget', 40, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'kinezioloska-edukacija'
        ),
        2026, 'full_time', 'self_funded', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'kinezioloska-edukacija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'kinezioloska-edukacija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'menadzment-u-sportu-sportski-turizam-i-sportska-rekreacija'
        ),
        2026, 'full_time', 'budget', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'menadzment-u-sportu-sportski-turizam-i-sportska-rekreacija'
        ),
        2026, 'full_time', 'self_funded', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'menadzment-u-sportu-sportski-turizam-i-sportska-rekreacija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'menadzment-u-sportu-sportski-turizam-i-sportska-rekreacija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'primijenjena-kineziologija'
        ),
        2026, 'full_time', 'budget', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'primijenjena-kineziologija'
        ),
        2026, 'full_time', 'self_funded', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'primijenjena-kineziologija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto' AND p.slug = 'primijenjena-kineziologija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'cestovni-saobracaj'
        ),
        2026, 'full_time', 'budget', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'cestovni-saobracaj'
        ),
        2026, 'full_time', 'self_funded', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'cestovni-saobracaj'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'cestovni-saobracaj'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'zeljeznicki-saobracaj'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'zeljeznicki-saobracaj'
        ),
        2026, 'full_time', 'self_funded', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'zeljeznicki-saobracaj'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'zeljeznicki-saobracaj'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'zrakoplovni-saobracaj'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'zrakoplovni-saobracaj'
        ),
        2026, 'full_time', 'self_funded', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'zrakoplovni-saobracaj'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'zrakoplovni-saobracaj'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'komunikacijske-tehnologije'
        ),
        2026, 'full_time', 'budget', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'komunikacijske-tehnologije'
        ),
        2026, 'full_time', 'self_funded', 12, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'komunikacijske-tehnologije'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'komunikacijske-tehnologije'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'postansko-logisticke-tehnologije'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'postansko-logisticke-tehnologije'
        ),
        2026, 'full_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'postansko-logisticke-tehnologije'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'postansko-logisticke-tehnologije'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'kompjuterske-i-informacijske-tehnologije'
        ),
        2026, 'full_time', 'budget', 30, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'kompjuterske-i-informacijske-tehnologije'
        ),
        2026, 'full_time', 'self_funded', 25, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'kompjuterske-i-informacijske-tehnologije'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk' AND p.slug = 'kompjuterske-i-informacijske-tehnologije'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'fizioterapija'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'fizioterapija'
        ),
        2026, 'full_time', 'self_funded', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'laboratorijske-tehnologije'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'laboratorijske-tehnologije'
        ),
        2026, 'full_time', 'self_funded', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'radioloske-tehnologije'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'radioloske-tehnologije'
        ),
        2026, 'full_time', 'self_funded', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'sanitarno-inzinjerstvo'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'sanitarno-inzinjerstvo'
        ),
        2026, 'full_time', 'self_funded', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'zdravstvena-njega'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'zdravstvena-njega'
        ),
        2026, 'full_time', 'self_funded', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'zdravstveni-nutricionizam-i-dietetika'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'zdravstveni-nutricionizam-i-dietetika'
        ),
        2026, 'full_time', 'self_funded', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'babicarstvo-primaljstvo'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs' AND p.slug = 'babicarstvo-primaljstvo'
        ),
        2026, 'full_time', 'self_funded', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ffsa' AND p.slug = 'farmacija'
        ),
        2026, 'full_time', 'budget', 70, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ffsa' AND p.slug = 'farmacija'
        ),
        2026, 'full_time', 'self_funded', 100, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ffsa' AND p.slug = 'farmacija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ffsa' AND p.slug = 'farmacija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-engleski-jezik-i-knjizevnost'
        ),
        2026, 'full_time', 'budget', 25, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-engleski-jezik-i-knjizevnost'
        ),
        2026, 'full_time', 'self_funded', 10, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-engleski-jezik-i-knjizevnost'
        ),
        2026, 'part_time', 'self_funded', 10, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-engleski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-engleski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 5, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-druga-studijska-grupa-i-engleski-jezik-i-knjizevnost'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-druga-studijska-grupa-i-engleski-jezik-i-knjizevnost'
        ),
        2026, 'part_time', 'self_funded', 5, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-bosanski-hrvatski-i-srpski-jezik-i-knjizevnosti-naroda-bosne-i-hercegovine'
        ),
        2026, 'full_time', 'budget', 16, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-bosanski-hrvatski-i-srpski-jezik-i-knjizevnosti-naroda-bosne-i-hercegovine'
        ),
        2026, 'full_time', 'self_funded', 3, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-bosanski-hrvatski-i-srpski-jezik-i-knjizevnosti-naroda-bosne-i-hercegovine'
        ),
        2026, 'part_time', 'self_funded', 3, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-bosanski-hrvatski-i-srpski-jezik-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-bosanski-hrvatski-i-srpski-jezik-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'self_funded', 2, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-bosanski-hrvatski-i-srpski-jezik-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 2, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-filozofija'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-filozofija'
        ),
        2026, 'part_time', 'self_funded', 5, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-filozofija-i-sociologija'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-filozofija-i-sociologija'
        ),
        2026, 'full_time', 'self_funded', 5, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-filozofija-i-sociologija'
        ),
        2026, 'part_time', 'self_funded', 5, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-filozofija-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-filozofija-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 5, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-sociologija'
        ),
        2026, 'full_time', 'budget', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-sociologija'
        ),
        2026, 'part_time', 'self_funded', 4, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-sociologija-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 6, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-sociologija-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 2, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-njemacki-jezik-i-knjizevnost'
        ),
        2026, 'full_time', 'budget', 25, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-njemacki-jezik-i-knjizevnost'
        ),
        2026, 'full_time', 'self_funded', 5, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-njemacki-jezik-i-knjizevnost'
        ),
        2026, 'part_time', 'self_funded', 5, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-njemacki-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-njemacki-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'self_funded', 5, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-njemacki-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 5, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-historija'
        ),
        2026, 'full_time', 'budget', 25, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-historija'
        ),
        2026, 'full_time', 'self_funded', 5, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-historija'
        ),
        2026, 'part_time', 'self_funded', 5, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-historija-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-historija-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'self_funded', 2, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-historija-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 3, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-historija-umjetnosti-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-historija-umjetnosti-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'self_funded', 5, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-historija-umjetnosti-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 5, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-druga-studijska-grupa-i-historija-umjetnosti'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-druga-studijska-grupa-i-historija-umjetnosti'
        ),
        2026, 'full_time', 'self_funded', 5, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-druga-studijska-grupa-i-historija-umjetnosti'
        ),
        2026, 'part_time', 'self_funded', 5, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-arheologija'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-arheologija'
        ),
        2026, 'full_time', 'self_funded', 5, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-arheologija-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-arheologija-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'self_funded', 5, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-knjizevnosti-naroda-bosne-i-hercegovine-i-bosanski-hrvatski-i-srpski-jezik-nastavnicki-smjer'
        ),
        2026, 'full_time', 'budget', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-knjizevnosti-naroda-bosne-i-hercegovine-i-bosanski-hrvatski-i-srpski-jezik-nastavnicki-smjer'
        ),
        2026, 'part_time', 'self_funded', 5, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-knjizevnosti-naroda-bosne-i-hercegovine-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-knjizevnosti-naroda-bosne-i-hercegovine-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 5, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-komparativna-knjizevnost-i-informacijske-nauke-bibliotekarstvo'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-komparativna-knjizevnost-i-informacijske-nauke-bibliotekarstvo'
        ),
        2026, 'full_time', 'self_funded', 2, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-komparativna-knjizevnost-i-informacijske-nauke-bibliotekarstvo'
        ),
        2026, 'part_time', 'self_funded', 3, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-komparativna-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 7, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-komparativna-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'self_funded', 2, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-komparativna-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 3, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-informacijske-nauke-bibliotekarstvo-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 7, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-informacijske-nauke-bibliotekarstvo-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'self_funded', 2, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-informacijske-nauke-bibliotekarstvo-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 3, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-komparativna-knjizevnost'
        ),
        2026, 'full_time', 'budget', 7, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-komparativna-knjizevnost'
        ),
        2026, 'full_time', 'self_funded', 2, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-komparativna-knjizevnost'
        ),
        2026, 'part_time', 'self_funded', 3, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-arapski-jezik-i-knjizevnost'
        ),
        2026, 'full_time', 'budget', 16, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-arapski-jezik-i-knjizevnost'
        ),
        2026, 'part_time', 'self_funded', 4, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-turski-jezik-i-knjizevnost'
        ),
        2026, 'full_time', 'budget', 18, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-turski-jezik-i-knjizevnost'
        ),
        2026, 'part_time', 'self_funded', 4, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-perzijski-jezik-i-knjizevnost'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-perzijski-jezik-i-knjizevnost'
        ),
        2026, 'part_time', 'self_funded', 2, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-arapski-i-perzijski-jezik-i-knjizevnost-oba-redoslijeda'
        ),
        2026, 'full_time', 'budget', 6, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-arapski-i-turski-jezik-i-knjizevnost-oba-redoslijeda'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-turski-i-perzijski-jezik-i-knjizevnost-oba-redoslijeda'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-arapski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 6, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-arapski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 2, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-turski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 6, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-turski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 2, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-perzijski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 3, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-perzijski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 2, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-pedagogija'
        ),
        2026, 'full_time', 'budget', 25, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-pedagogija'
        ),
        2026, 'full_time', 'self_funded', 25, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-pedagogija'
        ),
        2026, 'part_time', 'self_funded', 10, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-pedagogija-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-pedagogija-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'self_funded', 5, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-pedagogija-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 5, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-specijalna-pedagogija'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-specijalna-pedagogija'
        ),
        2026, 'full_time', 'self_funded', 5, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-specijalna-pedagogija'
        ),
        2026, 'part_time', 'self_funded', 5, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-psihologija'
        ),
        2026, 'full_time', 'budget', 30, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-psihologija'
        ),
        2026, 'full_time', 'self_funded', 30, 1200.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-francuski-jezik-i-knjizevnost'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-francuski-jezik-i-knjizevnost'
        ),
        2026, 'part_time', 'self_funded', 2, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-italijanski-jezik-i-knjizevnost'
        ),
        2026, 'full_time', 'budget', 9, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-italijanski-jezik-i-knjizevnost'
        ),
        2026, 'part_time', 'self_funded', 2, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-francuski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 6, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-francuski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 2, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-francuski-jezik-i-knjizevnost-i-italijanski-jezik-i-knjizevnost'
        ),
        2026, 'full_time', 'budget', 4, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-francuski-jezik-i-knjizevnost-i-italijanski-jezik-i-knjizevnost'
        ),
        2026, 'part_time', 'self_funded', 1, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-italijanski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-italijanski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 2, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-latinski-jezik-i-rimska-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 4, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-latinski-jezik-i-rimska-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 1, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-ruski-jezik-i-knjizevnost'
        ),
        2026, 'full_time', 'budget', 3, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'jednopredmetni-studij-ruski-jezik-i-knjizevnost'
        ),
        2026, 'part_time', 'self_funded', 2, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-ruski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'full_time', 'budget', 3, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff' AND p.slug = 'dvopredmetni-studij-ruski-jezik-i-knjizevnost-i-druga-studijska-grupa'
        ),
        2026, 'part_time', 'self_funded', 2, 900.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf' AND p.slug = 'gradevinarstvo'
        ),
        2026, 'full_time', 'budget', 52, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf' AND p.slug = 'gradevinarstvo'
        ),
        2026, 'full_time', 'self_funded', 48, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf' AND p.slug = 'gradevinarstvo'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf' AND p.slug = 'gradevinarstvo'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf' AND p.slug = 'geodezija-i-geoinformatika'
        ),
        2026, 'full_time', 'budget', 16, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf' AND p.slug = 'geodezija-i-geoinformatika'
        ),
        2026, 'full_time', 'self_funded', 16, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf' AND p.slug = 'geodezija-i-geoinformatika'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf' AND p.slug = 'geodezija-i-geoinformatika'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'kbf' AND p.slug = 'filozofsko-teoloski-studij'
        ),
        2026, 'full_time', 'budget', 12, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'kbf' AND p.slug = 'filozofsko-teoloski-studij'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'kbf' AND p.slug = 'filozofsko-teoloski-studij'
        ),
        2026, 'part_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'kbf' AND p.slug = 'filozofsko-teoloski-studij'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'masinski-proizvodni-inzinjering'
        ),
        2026, 'full_time', 'budget', 22, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'masinski-proizvodni-inzinjering'
        ),
        2026, 'full_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'masinski-proizvodni-inzinjering'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'masinski-proizvodni-inzinjering'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'industrijsko-inzinjerstvo-i-menadzment'
        ),
        2026, 'full_time', 'budget', 22, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'industrijsko-inzinjerstvo-i-menadzment'
        ),
        2026, 'full_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'industrijsko-inzinjerstvo-i-menadzment'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'industrijsko-inzinjerstvo-i-menadzment'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'energetika'
        ),
        2026, 'full_time', 'budget', 22, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'energetika'
        ),
        2026, 'full_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'energetika'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'energetika'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'procesno-i-okolinsko-inzinjerstvo'
        ),
        2026, 'full_time', 'budget', 22, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'procesno-i-okolinsko-inzinjerstvo'
        ),
        2026, 'full_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'procesno-i-okolinsko-inzinjerstvo'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'procesno-i-okolinsko-inzinjerstvo'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'klimatizacija-grijanje-i-hladenje'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'klimatizacija-grijanje-i-hladenje'
        ),
        2026, 'full_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'klimatizacija-grijanje-i-hladenje'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'klimatizacija-grijanje-i-hladenje'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'tehnologije-drveta'
        ),
        2026, 'full_time', 'budget', 22, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'tehnologije-drveta'
        ),
        2026, 'full_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'tehnologije-drveta'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'tehnologije-drveta'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'motori-i-vozila'
        ),
        2026, 'full_time', 'budget', 22, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'motori-i-vozila'
        ),
        2026, 'full_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'motori-i-vozila'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'motori-i-vozila'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'odbrambene-tehnologije'
        ),
        2026, 'full_time', 'budget', 22, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'odbrambene-tehnologije'
        ),
        2026, 'full_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'odbrambene-tehnologije'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'odbrambene-tehnologije'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'masinske-konstrukcije'
        ),
        2026, 'full_time', 'budget', 22, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'masinske-konstrukcije'
        ),
        2026, 'full_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'masinske-konstrukcije'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef' AND p.slug = 'masinske-konstrukcije'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf' AND p.slug = 'medicina'
        ),
        2026, 'full_time', 'budget', 80, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf' AND p.slug = 'medicina'
        ),
        2026, 'full_time', 'self_funded', 70, 6000.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf' AND p.slug = 'medicina'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf' AND p.slug = 'medicina'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf' AND p.slug = 'medunarodni-studij-medicine'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf' AND p.slug = 'medunarodni-studij-medicine'
        ),
        2026, 'full_time', 'self_funded', 30, 12000.00, 12000.00, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf' AND p.slug = 'medunarodni-studij-medicine'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf' AND p.slug = 'medunarodni-studij-medicine'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-kompoziciju'
        ),
        2026, 'full_time', 'budget', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-kompoziciju'
        ),
        2026, 'full_time', 'self_funded', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-kompoziciju'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-kompoziciju'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-dirigovanje'
        ),
        2026, 'full_time', 'budget', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-dirigovanje'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-dirigovanje'
        ),
        2026, 'part_time', 'self_funded', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-dirigovanje'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-solo-pjevanje'
        ),
        2026, 'full_time', 'budget', 3, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-solo-pjevanje'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-solo-pjevanje'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-solo-pjevanje'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'klavir'
        ),
        2026, 'full_time', 'budget', 4, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'klavir'
        ),
        2026, 'full_time', 'self_funded', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'klavir'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'klavir'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'udaraljke'
        ),
        2026, 'full_time', 'budget', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'udaraljke'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'udaraljke'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'udaraljke'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'violina'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'violina'
        ),
        2026, 'full_time', 'self_funded', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'violina'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'violina'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'viola'
        ),
        2026, 'full_time', 'budget', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'viola'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'viola'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'viola'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'violoncelo'
        ),
        2026, 'full_time', 'budget', 3, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'violoncelo'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'violoncelo'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'violoncelo'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'kontrabas'
        ),
        2026, 'full_time', 'budget', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'kontrabas'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'kontrabas'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'kontrabas'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'gitara'
        ),
        2026, 'full_time', 'budget', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'gitara'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'gitara'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'gitara'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'flauta'
        ),
        2026, 'full_time', 'budget', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'klarinet'
        ),
        2026, 'full_time', 'budget', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'horna'
        ),
        2026, 'full_time', 'budget', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'horna'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'horna'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'horna'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'saksofon'
        ),
        2026, 'full_time', 'budget', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'saksofon'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'saksofon'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'saksofon'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'truba'
        ),
        2026, 'full_time', 'budget', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'truba'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'truba'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'truba'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'fagot'
        ),
        2026, 'full_time', 'budget', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'fagot'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'fagot'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'fagot'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'harmonika'
        ),
        2026, 'full_time', 'budget', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'harmonika'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'harmonika'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'harmonika'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'muzikologija'
        ),
        2026, 'full_time', 'budget', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'muzikologija'
        ),
        2026, 'full_time', 'self_funded', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'muzikologija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'muzikologija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'etnomuzikologija'
        ),
        2026, 'full_time', 'budget', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'etnomuzikologija'
        ),
        2026, 'full_time', 'self_funded', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'etnomuzikologija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'etnomuzikologija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-muzicku-teoriju-i-pedagogiju'
        ),
        2026, 'full_time', 'budget', 6, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-muzicku-teoriju-i-pedagogiju'
        ),
        2026, 'full_time', 'self_funded', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-muzicku-teoriju-i-pedagogiju'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas' AND p.slug = 'odsjek-za-muzicku-teoriju-i-pedagogiju'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-predskolski-odgoj'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-predskolski-odgoj'
        ),
        2026, 'full_time', 'self_funded', 40, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-predskolski-odgoj'
        ),
        2026, 'part_time', 'self_funded', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-predskolski-odgoj'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-razrednu-nastavu'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-razrednu-nastavu'
        ),
        2026, 'full_time', 'self_funded', 40, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-razrednu-nastavu'
        ),
        2026, 'part_time', 'self_funded', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-razrednu-nastavu'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-kulturu-zivljenja-i-tehnicki-odgoj'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-kulturu-zivljenja-i-tehnicki-odgoj'
        ),
        2026, 'full_time', 'self_funded', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-kulturu-zivljenja-i-tehnicki-odgoj'
        ),
        2026, 'part_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-kulturu-zivljenja-i-tehnicki-odgoj'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-edukaciju-i-rehabilitaciju'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-edukaciju-i-rehabilitaciju'
        ),
        2026, 'full_time', 'self_funded', 40, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-edukaciju-i-rehabilitaciju'
        ),
        2026, 'part_time', 'self_funded', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf' AND p.slug = 'odsjek-za-edukaciju-i-rehabilitaciju'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'ratarstvo-povrtlarstvo'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'ratarstvo-povrtlarstvo'
        ),
        2026, 'full_time', 'self_funded', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'ratarstvo-povrtlarstvo'
        ),
        2026, 'part_time', 'self_funded', 4, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'ratarstvo-povrtlarstvo'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'vocarstvo-vinogradarstvo'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'vocarstvo-vinogradarstvo'
        ),
        2026, 'full_time', 'self_funded', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'vocarstvo-vinogradarstvo'
        ),
        2026, 'part_time', 'self_funded', 4, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'vocarstvo-vinogradarstvo'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'animalna-proizvodnja'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'animalna-proizvodnja'
        ),
        2026, 'full_time', 'self_funded', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'animalna-proizvodnja'
        ),
        2026, 'part_time', 'self_funded', 4, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'animalna-proizvodnja'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'ekonomika-agroindustrije'
        ),
        2026, 'full_time', 'budget', 6, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'ekonomika-agroindustrije'
        ),
        2026, 'full_time', 'self_funded', 3, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'ekonomika-agroindustrije'
        ),
        2026, 'part_time', 'self_funded', 3, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'ekonomika-agroindustrije'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'prehrambene-tehnologije'
        ),
        2026, 'full_time', 'budget', 40, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'prehrambene-tehnologije'
        ),
        2026, 'full_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'prehrambene-tehnologije'
        ),
        2026, 'part_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'prehrambene-tehnologije'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'nutricionizam'
        ),
        2026, 'full_time', 'budget', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'nutricionizam'
        ),
        2026, 'full_time', 'self_funded', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'nutricionizam'
        ),
        2026, 'part_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf' AND p.slug = 'nutricionizam'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pravo' AND p.slug = 'pravo'
        ),
        2026, 'full_time', 'budget', 100, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pravo' AND p.slug = 'pravo'
        ),
        2026, 'full_time', 'self_funded', 100, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pravo' AND p.slug = 'pravo'
        ),
        2026, 'part_time', 'self_funded', 50, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pravo' AND p.slug = 'pravo'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'biologija-nastavnicki-smjer'
        ),
        2026, 'full_time', 'budget', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'biologija-nastavnicki-smjer'
        ),
        2026, 'full_time', 'self_funded', 2, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'biologija-nastavnicki-smjer'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'biologija-nastavnicki-smjer'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-biohemija-i-fiziologija'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-biohemija-i-fiziologija'
        ),
        2026, 'full_time', 'self_funded', 8, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-biohemija-i-fiziologija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-biohemija-i-fiziologija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-ekologija'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-ekologija'
        ),
        2026, 'full_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-ekologija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-ekologija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-genetika'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-genetika'
        ),
        2026, 'full_time', 'self_funded', 8, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-genetika'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-genetika'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-mikrobiologija'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-mikrobiologija'
        ),
        2026, 'full_time', 'self_funded', 7, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-mikrobiologija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'smjer-mikrobiologija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika'
        ),
        2026, 'full_time', 'budget', 25, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika'
        ),
        2026, 'full_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika-i-informatika-u-obrazovanju'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika-i-informatika-u-obrazovanju'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika-i-informatika-u-obrazovanju'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika-i-informatika-u-obrazovanju'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika-u-obrazovanju'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika-u-obrazovanju'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika-u-obrazovanju'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'fizika-u-obrazovanju'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'geografija-nastavnicki-smjer'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'geografija-nastavnicki-smjer'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'geografija-nastavnicki-smjer'
        ),
        2026, 'part_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'geografija-nastavnicki-smjer'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'regionalno-i-prostorno-planiranje'
        ),
        2026, 'full_time', 'budget', 20, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'regionalno-i-prostorno-planiranje'
        ),
        2026, 'full_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'regionalno-i-prostorno-planiranje'
        ),
        2026, 'part_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'regionalno-i-prostorno-planiranje'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'turizam'
        ),
        2026, 'full_time', 'budget', 25, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'turizam'
        ),
        2026, 'full_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'turizam'
        ),
        2026, 'part_time', 'self_funded', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'turizam'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'zastita-zivotne-sredine'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'zastita-zivotne-sredine'
        ),
        2026, 'full_time', 'self_funded', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'zastita-zivotne-sredine'
        ),
        2026, 'part_time', 'self_funded', 5, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'zastita-zivotne-sredine'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'hemija-opsti-smjer'
        ),
        2026, 'full_time', 'budget', 30, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'hemija-opsti-smjer'
        ),
        2026, 'full_time', 'self_funded', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'hemija-opsti-smjer'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'hemija-opsti-smjer'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'hemija-nastavnicki-smjer'
        ),
        2026, 'full_time', 'budget', 8, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'hemija-nastavnicki-smjer'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'hemija-nastavnicki-smjer'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'hemija-nastavnicki-smjer'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'kontrola-kvaliteta-i-zastita-okolisa'
        ),
        2026, 'full_time', 'budget', 12, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'kontrola-kvaliteta-i-zastita-okolisa'
        ),
        2026, 'full_time', 'self_funded', 3, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'kontrola-kvaliteta-i-zastita-okolisa'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'kontrola-kvaliteta-i-zastita-okolisa'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'matematicke-i-kompjuterske-nauke-opci-smjer'
        ),
        2026, 'full_time', 'budget', 7, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'matematicke-i-kompjuterske-nauke-opci-smjer'
        ),
        2026, 'full_time', 'self_funded', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'matematicke-i-kompjuterske-nauke-opci-smjer'
        ),
        2026, 'part_time', 'self_funded', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'matematicke-i-kompjuterske-nauke-opci-smjer'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'primijenjena-matematika'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'primijenjena-matematika'
        ),
        2026, 'full_time', 'self_funded', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'primijenjena-matematika'
        ),
        2026, 'part_time', 'self_funded', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'primijenjena-matematika'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'nastavnicki-smjer-matematika'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'nastavnicki-smjer-matematika'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'nastavnicki-smjer-matematika'
        ),
        2026, 'part_time', 'self_funded', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'nastavnicki-smjer-matematika'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'nastavnicki-smjer-matematika-i-informatika'
        ),
        2026, 'full_time', 'budget', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'nastavnicki-smjer-matematika-i-informatika'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'nastavnicki-smjer-matematika-i-informatika'
        ),
        2026, 'part_time', 'self_funded', 1, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'nastavnicki-smjer-matematika-i-informatika'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'kompjuterske-nauke'
        ),
        2026, 'full_time', 'budget', 80, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'kompjuterske-nauke'
        ),
        2026, 'full_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'kompjuterske-nauke'
        ),
        2026, 'part_time', 'self_funded', 3, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf' AND p.slug = 'kompjuterske-nauke'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'integrirani-studij-dentalne-medicine'
        ),
        2026, 'full_time', 'budget', 40, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'integrirani-studij-dentalne-medicine'
        ),
        2026, 'full_time', 'self_funded', 100, 7000.00, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'integrirani-studij-dentalne-medicine'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'integrirani-studij-dentalne-medicine'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'integrirani-studij-dentalne-medicine-na-engleskom-jeziku'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'integrirani-studij-dentalne-medicine-na-engleskom-jeziku'
        ),
        2026, 'full_time', 'self_funded', 5, 12000.00, 12000.00, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'integrirani-studij-dentalne-medicine-na-engleskom-jeziku'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'integrirani-studij-dentalne-medicine-na-engleskom-jeziku'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'dentalna-higijena-dualni-studij'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'dentalna-higijena-dualni-studij'
        ),
        2026, 'full_time', 'self_funded', 4, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'dentalna-higijena-dualni-studij'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf' AND p.slug = 'dentalna-higijena-dualni-studij'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo' AND p.slug = 'odsjek-sumarstvo'
        ),
        2026, 'full_time', 'budget', 42, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo' AND p.slug = 'odsjek-sumarstvo'
        ),
        2026, 'full_time', 'self_funded', 14, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo' AND p.slug = 'odsjek-sumarstvo'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo' AND p.slug = 'odsjek-sumarstvo'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo' AND p.slug = 'odsjek-hortikultura'
        ),
        2026, 'full_time', 'budget', 10, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo' AND p.slug = 'odsjek-hortikultura'
        ),
        2026, 'full_time', 'self_funded', 4, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo' AND p.slug = 'odsjek-hortikultura'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo' AND p.slug = 'odsjek-hortikultura'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'vf' AND p.slug = 'veterinarska-medicina'
        ),
        2026, 'full_time', 'budget', 65, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'vf' AND p.slug = 'veterinarska-medicina'
        ),
        2026, 'full_time', 'self_funded', 15, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'vf' AND p.slug = 'veterinarska-medicina'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'vf' AND p.slug = 'veterinarska-medicina'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fu' AND p.slug = 'uprava'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fu' AND p.slug = 'uprava'
        ),
        2026, 'full_time', 'self_funded', 50, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fu' AND p.slug = 'uprava'
        ),
        2026, 'part_time', 'self_funded', 50, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fu' AND p.slug = 'uprava'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    )
ON CONFLICT (program_id, academic_year_start, study_mode, funding_type) DO NOTHING;

-- ius/universities.csv (1 row)
INSERT INTO universities
    (code, slug, sector, status, address, latitude, longitude, place_id, logo_url, backdrop_url, website_url, contact_email, contact_phone, deleted)
VALUES
    ('IUS', 'ius', 'private', 'published', 'Hrasnička cesta 15, 71210 Ilidža', 43.82193344706963, 18.30901654232887, 'ChIJe9o3uwvKWEcRua99BJlgTaE', '/assets/ius/logo', '/assets/ius/backdrop', 'https://www.ius.edu.ba/', 'info@ius.edu.ba', '+387 33 957 101', false)
ON CONFLICT (code) DO NOTHING;

-- ius/university_translations.csv (2 rows)
INSERT INTO university_translations
    (university_id, locale, name, about)
VALUES
    (
        (SELECT id FROM universities WHERE code = 'IUS'),
        'bs', 'Internacionalni univerzitet u Sarajevu', NULL
    ),
    (
        (SELECT id FROM universities WHERE code = 'IUS'),
        'en', 'International University of Sarajevo', NULL
    )
ON CONFLICT (university_id, locale) DO NOTHING;

-- ius/faculties.csv (6 rows)
INSERT INTO faculties
    (university_id, slug, status, latitude, longitude, place_id, deleted)
VALUES
    (
        (SELECT id FROM universities WHERE code = 'IUS'),
        'fens', 'published', 43.82193344706963, 18.30901654232887, 'ChIJe9o3uwvKWEcRua99BJlgTaE', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'IUS'),
        'fass', 'published', 43.82193344706963, 18.30901654232887, 'ChIJe9o3uwvKWEcRua99BJlgTaE', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'IUS'),
        'fba', 'published', 43.82193344706963, 18.30901654232887, 'ChIJe9o3uwvKWEcRua99BJlgTaE', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'IUS'),
        'law', 'published', 43.82193344706963, 18.30901654232887, 'ChIJe9o3uwvKWEcRua99BJlgTaE', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'IUS'),
        'fedu', 'published', 43.82193344706963, 18.30901654232887, 'ChIJe9o3uwvKWEcRua99BJlgTaE', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'IUS'),
        'fms', 'published', 43.82193344706963, 18.30901654232887, 'ChIJe9o3uwvKWEcRua99BJlgTaE', false
    )
ON CONFLICT (university_id, slug) DO NOTHING;

-- ius/faculty_translations.csv (12 rows)
INSERT INTO faculty_translations
    (faculty_id, locale, name)
VALUES
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'bs', 'Fakultet prirodnih i tehničkih nauka'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'en', 'Faculty of Engineering and Natural Sciences'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass'
        ),
        'bs', 'Fakultet umjetnosti i društvenih nauka'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass'
        ),
        'en', 'Faculty of Arts and Social Sciences'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'bs', 'Fakultet menadžmenta i javne uprave'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'en', 'Faculty of Business and Administration'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law'
        ),
        'bs', 'Pravni fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law'
        ),
        'en', 'Faculty of Law'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu'
        ),
        'bs', 'Edukacijski fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu'
        ),
        'en', 'Faculty of Education'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms'
        ),
        'bs', 'Fakultet medicinskih nauka'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms'
        ),
        'en', 'Faculty of Medical Sciences'
    )
ON CONFLICT (faculty_id, locale) DO NOTHING;

-- ius/programs.csv (41 rows)
INSERT INTO programs
    (faculty_id, slug, level, duration_semesters, ects, has_entrance_exam, teaching_language, status, deleted)
VALUES
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'racunarske-nauke-i-inzinjering', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'elektrotehnika-i-elektronika', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'genetika-i-bioinzinjering', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'masinstvo', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'arhitektura', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'softverski-inzinjering', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'umjetna-inteligencija-i-inzinjering-podataka', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'ekonomija', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'menadzment', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'politicke-nauke-i-medunarodni-odnosi', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'medunarodno-poslovanje-i-finansije', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'medunarodni-odnosi-i-diplomatija', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass'
        ),
        'engleski-jezik-i-knjizevnost', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass'
        ),
        'vizualne-umjetnosti-i-dizajn-vizualnih-komunikacija-vacd', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass'
        ),
        'psihologija', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass'
        ),
        'mediji-i-komunikacija', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law'
        ),
        'opce-pravo', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu'
        ),
        'engleski-jezik-i-knjizevnost-nastavnicki-smjer', 'integrated', 10, 300, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu'
        ),
        'turski-jezik-i-knjizevnost-nastavnicki-smjer', 'integrated', 10, 300, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'masinstvo-itu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'arhitektura-itu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'ekonomija-itu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'elektrotehnika-i-elektronika-komunikacije-itu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'racunarske-nauke-i-inzinjering-itu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'bioinzinjering-itu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'ekonomija-iu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'menadzment-iu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'politicke-nauke-i-medunarodni-odnosi-iu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'racunarske-nauke-i-inzinjering-iu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass'
        ),
        'engleski-jezik-i-knjizevnost-iu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law'
        ),
        'pravo-iu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'umjetna-inteligencija-i-inzinjering-podataka-iu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'racunarski-inzinjering-mu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'bioinzinjering-mu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu'
        ),
        'engleski-jezik-i-knjizevnost-nastavnicki-smjer-mu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law'
        ),
        'pravo-mu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass'
        ),
        'psihologija-mu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'menadzment-mu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms'
        ),
        'medicina', 'integrated', 12, 360, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms'
        ),
        'dentalna-medicina-sbu', 'integrated', 12, 360, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms'
        ),
        'dentalna-medicina', 'integrated', 12, 360, NULL, 'en', 'published', false
    )
ON CONFLICT (faculty_id, slug) DO NOTHING;

-- ius/program_translations.csv (82 rows)
INSERT INTO program_translations
    (program_id, locale, name, content)
VALUES
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'racunarske-nauke-i-inzinjering'
        ),
        'bs', 'Računarske nauke i inžinjering', 'Studij prvog ciklusa „Računarske nauke i inžinjering“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'racunarske-nauke-i-inzinjering'
        ),
        'en', 'Computer Sciences and Engineering', 'The bachelor’s programme in Computer Sciences and Engineering lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'elektrotehnika-i-elektronika'
        ),
        'bs', 'Elektrotehnika i elektronika', 'Studij prvog ciklusa „Elektrotehnika i elektronika“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'elektrotehnika-i-elektronika'
        ),
        'en', 'Electrical and Electronics Engineering', 'The bachelor’s programme in Electrical and Electronics Engineering lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'genetika-i-bioinzinjering'
        ),
        'bs', 'Genetika i bioinženjering', 'Studij prvog ciklusa „Genetika i bioinženjering“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'genetika-i-bioinzinjering'
        ),
        'en', 'Genetics and Bioengineering', 'The bachelor’s programme in Genetics and Bioengineering lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'masinstvo'
        ),
        'bs', 'Mašinstvo', 'Studij prvog ciklusa „Mašinstvo“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'masinstvo'
        ),
        'en', 'Mechanical Engineering', 'The bachelor’s programme in Mechanical Engineering lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'arhitektura'
        ),
        'bs', 'Arhitektura', 'Studij prvog ciklusa „Arhitektura“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'arhitektura'
        ),
        'en', 'Architecture', 'The bachelor’s programme in Architecture lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'softverski-inzinjering'
        ),
        'bs', 'Softverski inžinjering', 'Studij prvog ciklusa „Softverski inžinjering“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'softverski-inzinjering'
        ),
        'en', 'Software Engineering', 'The bachelor’s programme in Software Engineering lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'umjetna-inteligencija-i-inzinjering-podataka'
        ),
        'bs', 'Umjetna inteligencija i inžinjering podataka', 'Studij prvog ciklusa „Umjetna inteligencija i inžinjering podataka“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'umjetna-inteligencija-i-inzinjering-podataka'
        ),
        'en', 'Artificial Intelligence and Data Engineering', 'The bachelor’s programme in Artificial Intelligence and Data Engineering lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'ekonomija'
        ),
        'bs', 'Ekonomija', 'Studij prvog ciklusa „Ekonomija“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'ekonomija'
        ),
        'en', 'Economics', 'The bachelor’s programme in Economics lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'menadzment'
        ),
        'bs', 'Menadžment', 'Studij prvog ciklusa „Menadžment“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'menadzment'
        ),
        'en', 'Management', 'The bachelor’s programme in Management lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi'
        ),
        'bs', 'Političke nauke i međunarodni odnosi', 'Studij prvog ciklusa „Političke nauke i međunarodni odnosi“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi'
        ),
        'en', 'Political Science and International Relations', 'The bachelor’s programme in Political Science and International Relations lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'medunarodno-poslovanje-i-finansije'
        ),
        'bs', 'Međunarodno poslovanje i finansije', 'Studij prvog ciklusa „Međunarodno poslovanje i finansije“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'medunarodno-poslovanje-i-finansije'
        ),
        'en', 'International Business and Finance', 'The bachelor’s programme in International Business and Finance lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'medunarodni-odnosi-i-diplomatija'
        ),
        'bs', 'Međunarodni odnosi i diplomatija', 'Studij prvog ciklusa „Međunarodni odnosi i diplomatija“ traje 8 semestara i nosi 240 ECTS bodova. Ovo je usmjerenje u okviru studija političkih nauka i međunarodnih odnosa.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'medunarodni-odnosi-i-diplomatija'
        ),
        'en', 'International Relations and Diplomacy', 'The bachelor’s programme in International Relations and Diplomacy lasts 8 semesters and carries 240 ECTS credits. This is a track within Political Science and International Relations.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'engleski-jezik-i-knjizevnost'
        ),
        'bs', 'Engleski jezik i književnost', 'Studij prvog ciklusa „Engleski jezik i književnost“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'engleski-jezik-i-knjizevnost'
        ),
        'en', 'English Language and Literature', 'The bachelor’s programme in English Language and Literature lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'vizualne-umjetnosti-i-dizajn-vizualnih-komunikacija-vacd'
        ),
        'bs', 'Vizualne umjetnosti i dizajn vizualnih komunikacija', 'Studij prvog ciklusa „Vizualne umjetnosti i dizajn vizualnih komunikacija“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'vizualne-umjetnosti-i-dizajn-vizualnih-komunikacija-vacd'
        ),
        'en', 'Visual Arts and Visual Communications Design', 'The bachelor’s programme in Visual Arts and Visual Communications Design lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'psihologija'
        ),
        'bs', 'Psihologija', 'Studij prvog ciklusa „Psihologija“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'psihologija'
        ),
        'en', 'Psychology', 'The bachelor’s programme in Psychology lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'mediji-i-komunikacija'
        ),
        'bs', 'Mediji i komunikacije', 'Studij prvog ciklusa „Mediji i komunikacije“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'mediji-i-komunikacija'
        ),
        'en', 'Media and Communication', 'The bachelor’s programme in Media and Communication lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law' AND p.slug = 'opce-pravo'
        ),
        'bs', 'Pravo – opći smjer', 'Studij prvog ciklusa „Pravo – opći smjer“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law' AND p.slug = 'opce-pravo'
        ),
        'en', 'Law', 'The bachelor’s programme in Law lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu' AND p.slug = 'engleski-jezik-i-knjizevnost-nastavnicki-smjer'
        ),
        'bs', 'Engleski jezik i književnost – nastavnički smjer', 'Integrisani studij „Engleski jezik i književnost – nastavnički smjer“ traje 10 semestara i nosi 300 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu' AND p.slug = 'engleski-jezik-i-knjizevnost-nastavnicki-smjer'
        ),
        'en', 'English Language and Literature, Teaching', 'The integrated programme in English Language and Literature, Teaching lasts 10 semesters and carries 300 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu' AND p.slug = 'turski-jezik-i-knjizevnost-nastavnicki-smjer'
        ),
        'bs', 'Turski jezik i književnost – nastavnički smjer', 'Integrisani studij „Turski jezik i književnost – nastavnički smjer“ traje 10 semestara i nosi 300 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu' AND p.slug = 'turski-jezik-i-knjizevnost-nastavnicki-smjer'
        ),
        'en', 'Turkish Language and Literature, Teaching', 'The integrated programme in Turkish Language and Literature, Teaching lasts 10 semesters and carries 300 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'masinstvo-itu'
        ),
        'bs', 'Mašinstvo (IUS–ITU)', 'Studij prvog ciklusa „Mašinstvo (IUS–ITU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Tehnički univerzitet u Istanbulu zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'masinstvo-itu'
        ),
        'en', 'Mechanical Engineering (IUS–ITU)', 'The bachelor’s programme in Mechanical Engineering lasts 8 semesters and carries 240 ECTS credits. IUS and Istanbul Technical University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'arhitektura-itu'
        ),
        'bs', 'Arhitektura (IUS–ITU)', 'Studij prvog ciklusa „Arhitektura (IUS–ITU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Tehnički univerzitet u Istanbulu zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'arhitektura-itu'
        ),
        'en', 'Architecture (IUS–ITU)', 'The bachelor’s programme in Architecture lasts 8 semesters and carries 240 ECTS credits. IUS and Istanbul Technical University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'ekonomija-itu'
        ),
        'bs', 'Ekonomija (IUS–ITU)', 'Studij prvog ciklusa „Ekonomija (IUS–ITU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Tehnički univerzitet u Istanbulu zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'ekonomija-itu'
        ),
        'en', 'Economics (IUS–ITU)', 'The bachelor’s programme in Economics lasts 8 semesters and carries 240 ECTS credits. IUS and Istanbul Technical University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'elektrotehnika-i-elektronika-komunikacije-itu'
        ),
        'bs', 'Elektrotehnika i elektronika (komunikacije) (IUS–ITU)', 'Studij prvog ciklusa „Elektrotehnika i elektronika (komunikacije) (IUS–ITU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Tehnički univerzitet u Istanbulu zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'elektrotehnika-i-elektronika-komunikacije-itu'
        ),
        'en', 'Electronics and Communications Engineering (IUS–ITU)', 'The bachelor’s programme in Electronics and Communications Engineering lasts 8 semesters and carries 240 ECTS credits. IUS and Istanbul Technical University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'racunarske-nauke-i-inzinjering-itu'
        ),
        'bs', 'Računarske nauke i inžinjering (IUS–ITU)', 'Studij prvog ciklusa „Računarske nauke i inžinjering (IUS–ITU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Tehnički univerzitet u Istanbulu zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'racunarske-nauke-i-inzinjering-itu'
        ),
        'en', 'Computer Engineering (IUS–ITU)', 'The bachelor’s programme in Computer Engineering lasts 8 semesters and carries 240 ECTS credits. IUS and Istanbul Technical University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'bioinzinjering-itu'
        ),
        'bs', 'Bioinžinjering (IUS–ITU)', 'Studij prvog ciklusa „Bioinžinjering (IUS–ITU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Tehnički univerzitet u Istanbulu zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'bioinzinjering-itu'
        ),
        'en', 'Bioengineering (IUS–ITU)', 'The bachelor’s programme in Bioengineering lasts 8 semesters and carries 240 ECTS credits. IUS and Istanbul Technical University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'ekonomija-iu'
        ),
        'bs', 'Ekonomija (IUS–IU)', 'Studij prvog ciklusa „Ekonomija (IUS–IU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Univerzitet u Istanbulu zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'ekonomija-iu'
        ),
        'en', 'Economics (IUS–IU)', 'The bachelor’s programme in Economics lasts 8 semesters and carries 240 ECTS credits. IUS and Istanbul University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'menadzment-iu'
        ),
        'bs', 'Menadžment (IUS–IU)', 'Studij prvog ciklusa „Menadžment (IUS–IU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Univerzitet u Istanbulu zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'menadzment-iu'
        ),
        'en', 'Management (IUS–IU)', 'The bachelor’s programme in Management lasts 8 semesters and carries 240 ECTS credits. IUS and Istanbul University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi-iu'
        ),
        'bs', 'Političke nauke i međunarodni odnosi (IUS–IU)', 'Studij prvog ciklusa „Političke nauke i međunarodni odnosi (IUS–IU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Univerzitet u Istanbulu zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi-iu'
        ),
        'en', 'Political Science and International Relations (IUS–IU)', 'The bachelor’s programme in Political Science and International Relations lasts 8 semesters and carries 240 ECTS credits. IUS and Istanbul University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'racunarske-nauke-i-inzinjering-iu'
        ),
        'bs', 'Računarske nauke i inžinjering (IUS–IU)', 'Studij prvog ciklusa „Računarske nauke i inžinjering (IUS–IU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Univerzitet u Istanbulu zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'racunarske-nauke-i-inzinjering-iu'
        ),
        'en', 'Computer Engineering (IUS–IU)', 'The bachelor’s programme in Computer Engineering lasts 8 semesters and carries 240 ECTS credits. IUS and Istanbul University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'engleski-jezik-i-knjizevnost-iu'
        ),
        'bs', 'Engleski jezik i književnost (IUS–IU)', 'Studij prvog ciklusa „Engleski jezik i književnost (IUS–IU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Univerzitet u Istanbulu zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'engleski-jezik-i-knjizevnost-iu'
        ),
        'en', 'English Language and Literature (IUS–IU)', 'The bachelor’s programme in English Language and Literature lasts 8 semesters and carries 240 ECTS credits. IUS and Istanbul University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law' AND p.slug = 'pravo-iu'
        ),
        'bs', 'Pravo (IUS–IU)', 'Studij prvog ciklusa „Pravo (IUS–IU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Univerzitet u Istanbulu zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law' AND p.slug = 'pravo-iu'
        ),
        'en', 'Law (IUS–IU)', 'The bachelor’s programme in Law lasts 8 semesters and carries 240 ECTS credits. IUS and Istanbul University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'umjetna-inteligencija-i-inzinjering-podataka-iu'
        ),
        'bs', 'Umjetna inteligencija i inžinjering podataka (IUS–IU)', 'Studij prvog ciklusa „Umjetna inteligencija i inžinjering podataka (IUS–IU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Univerzitet u Istanbulu zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'umjetna-inteligencija-i-inzinjering-podataka-iu'
        ),
        'en', 'Artificial Intelligence and Data Engineering (IUS–IU)', 'The bachelor’s programme in Artificial Intelligence and Data Engineering lasts 8 semesters and carries 240 ECTS credits. IUS and Istanbul University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'racunarski-inzinjering-mu'
        ),
        'bs', 'Računarski inžinjering (IUS–MU)', 'Studij prvog ciklusa „Računarski inžinjering (IUS–MU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Univerzitet Marmara zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'racunarski-inzinjering-mu'
        ),
        'en', 'Computer Engineering (IUS–MU)', 'The bachelor’s programme in Computer Engineering lasts 8 semesters and carries 240 ECTS credits. IUS and Marmara University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'bioinzinjering-mu'
        ),
        'bs', 'Bioinžinjering (IUS–MU)', 'Studij prvog ciklusa „Bioinžinjering (IUS–MU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Univerzitet Marmara zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'bioinzinjering-mu'
        ),
        'en', 'Bioengineering (IUS–MU)', 'The bachelor’s programme in Bioengineering lasts 8 semesters and carries 240 ECTS credits. IUS and Marmara University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu' AND p.slug = 'engleski-jezik-i-knjizevnost-nastavnicki-smjer-mu'
        ),
        'bs', 'Engleski jezik i književnost - nastavnički smjer (IUS–MU)', 'Studij prvog ciklusa „Engleski jezik i književnost - nastavnički smjer (IUS–MU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Univerzitet Marmara zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu' AND p.slug = 'engleski-jezik-i-knjizevnost-nastavnicki-smjer-mu'
        ),
        'en', 'English Language Teaching (IUS–MU)', 'The bachelor’s programme in English Language Teaching lasts 8 semesters and carries 240 ECTS credits. IUS and Marmara University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law' AND p.slug = 'pravo-mu'
        ),
        'bs', 'Pravo (IUS–MU)', 'Studij prvog ciklusa „Pravo (IUS–MU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Univerzitet Marmara zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law' AND p.slug = 'pravo-mu'
        ),
        'en', 'Law (IUS–MU)', 'The bachelor’s programme in Law lasts 8 semesters and carries 240 ECTS credits. IUS and Marmara University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'psihologija-mu'
        ),
        'bs', 'Psihologija (IUS–MU)', 'Studij prvog ciklusa „Psihologija (IUS–MU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Univerzitet Marmara zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'psihologija-mu'
        ),
        'en', 'Psychology (IUS–MU)', 'The bachelor’s programme in Psychology lasts 8 semesters and carries 240 ECTS credits. IUS and Marmara University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'menadzment-mu'
        ),
        'bs', 'Menadžment (IUS–MU)', 'Studij prvog ciklusa „Menadžment (IUS–MU)“ traje 8 semestara i nosi 240 ECTS bodova. IUS i Univerzitet Marmara zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'menadzment-mu'
        ),
        'en', 'Management (IUS–MU)', 'The bachelor’s programme in Management lasts 8 semesters and carries 240 ECTS credits. IUS and Marmara University jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms' AND p.slug = 'medicina'
        ),
        'bs', 'Medicina (IUS–SBU)', 'Integrisani studij „Medicina (IUS–SBU)“ traje 12 semestara i nosi 360 ECTS bodova. IUS i Univerzitet zdravstvenih nauka u Turskoj zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms' AND p.slug = 'medicina'
        ),
        'en', 'Medicine (IUS–SBU)', 'The integrated programme in Medicine lasts 12 semesters and carries 360 ECTS credits. IUS and the University of Health Sciences in Türkiye jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms' AND p.slug = 'dentalna-medicina-sbu'
        ),
        'bs', 'Dentalna medicina (IUS–SBU)', 'Integrisani studij „Dentalna medicina (IUS–SBU)“ traje 12 semestara i nosi 360 ECTS bodova. IUS i Univerzitet zdravstvenih nauka u Turskoj zajednički izvode program za sticanje dvojne diplome.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms' AND p.slug = 'dentalna-medicina-sbu'
        ),
        'en', 'Dental Medicine (IUS–SBU)', 'The integrated programme in Dental Medicine lasts 12 semesters and carries 360 ECTS credits. IUS and the University of Health Sciences in Türkiye jointly offer this dual degree.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms' AND p.slug = 'dentalna-medicina'
        ),
        'bs', 'Dentalna medicina', 'Integrisani studij „Dentalna medicina“ traje 12 semestara i nosi 360 ECTS bodova. Upis se organizuje ako se prijavi najmanje polovina planiranog broja kandidata.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms' AND p.slug = 'dentalna-medicina'
        ),
        'en', 'Dental Medicine', 'The integrated programme in Dental Medicine lasts 12 semesters and carries 360 ECTS credits. Admission requires applications for at least half the planned places.'
    )
ON CONFLICT (program_id, locale) DO NOTHING;

-- ius/program_offerings.csv (41 rows)
INSERT INTO program_offerings
    (program_id, academic_year_start, study_mode, funding_type, quota, annual_tuition_domestic_bam, annual_tuition_foreign_bam, updated_by)
VALUES
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'racunarske-nauke-i-inzinjering'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'elektrotehnika-i-elektronika'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'genetika-i-bioinzinjering'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'masinstvo'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'arhitektura'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'softverski-inzinjering'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'umjetna-inteligencija-i-inzinjering-podataka'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'ekonomija'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'menadzment'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'medunarodno-poslovanje-i-finansije'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'medunarodni-odnosi-i-diplomatija'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'engleski-jezik-i-knjizevnost'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'vizualne-umjetnosti-i-dizajn-vizualnih-komunikacija-vacd'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'psihologija'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'mediji-i-komunikacija'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law' AND p.slug = 'opce-pravo'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu' AND p.slug = 'engleski-jezik-i-knjizevnost-nastavnicki-smjer'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu' AND p.slug = 'turski-jezik-i-knjizevnost-nastavnicki-smjer'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'masinstvo-itu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'arhitektura-itu'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'ekonomija-itu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'elektrotehnika-i-elektronika-komunikacije-itu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'racunarske-nauke-i-inzinjering-itu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'bioinzinjering-itu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'ekonomija-iu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'menadzment-iu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi-iu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'racunarske-nauke-i-inzinjering-iu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'engleski-jezik-i-knjizevnost-iu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law' AND p.slug = 'pravo-iu'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'umjetna-inteligencija-i-inzinjering-podataka-iu'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'racunarski-inzinjering-mu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens' AND p.slug = 'bioinzinjering-mu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu' AND p.slug = 'engleski-jezik-i-knjizevnost-nastavnicki-smjer-mu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8300.00, 10561.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law' AND p.slug = 'pravo-mu'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass' AND p.slug = 'psihologija-mu'
        ),
        2026, 'full_time', 'self_funded', NULL, 9400.00, 12908.48, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba' AND p.slug = 'menadzment-mu'
        ),
        2026, 'full_time', 'self_funded', NULL, 8800.00, 11734.98, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms' AND p.slug = 'medicina'
        ),
        2026, 'full_time', 'self_funded', NULL, 16135.60, 26892.66, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms' AND p.slug = 'dentalna-medicina-sbu'
        ),
        2026, 'full_time', 'self_funded', NULL, 12908.48, 21514.13, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms' AND p.slug = 'dentalna-medicina'
        ),
        2026, 'full_time', 'self_funded', NULL, NULL, NULL, NULL
    )
ON CONFLICT (program_id, academic_year_start, study_mode, funding_type) DO NOTHING;

-- ibu/universities.csv (1 row)
INSERT INTO universities
    (code, slug, sector, status, address, latitude, longitude, place_id, logo_url, backdrop_url, website_url, contact_email, contact_phone, deleted)
VALUES
    ('IBU', 'ibu', 'private', 'published', 'Francuske revolucije bb, 71210 Ilidža', 43.81856, 18.31185, 'ChIJO7_WmQ_KWEcRYcRhjC02l28', '/assets/ibu/logo', '/assets/ibu/backdrop', 'https://www.ibu.edu.ba/', 'info@ibu.edu.ba', '+387 33 944 400', false)
ON CONFLICT (code) DO NOTHING;

-- ibu/university_translations.csv (2 rows)
INSERT INTO university_translations
    (university_id, locale, name, about)
VALUES
    (
        (SELECT id FROM universities WHERE code = 'IBU'),
        'bs', 'Internacionalni Burč univerzitet', NULL
    ),
    (
        (SELECT id FROM universities WHERE code = 'IBU'),
        'en', 'International Burch University', NULL
    )
ON CONFLICT (university_id, locale) DO NOTHING;

-- ibu/faculties.csv (3 rows)
INSERT INTO faculties
    (university_id, slug, status, latitude, longitude, place_id, deleted)
VALUES
    (
        (SELECT id FROM universities WHERE code = 'IBU'),
        'humanistika', 'published', 43.81856, 18.31185, 'ChIJO7_WmQ_KWEcRYcRhjC02l28', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'IBU'),
        'ekonomija', 'published', 43.81856, 18.31185, 'ChIJO7_WmQ_KWEcRYcRhjC02l28', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'IBU'),
        'inzenjerstvo', 'published', 43.81856, 18.31185, 'ChIJO7_WmQ_KWEcRYcRhjC02l28', false
    )
ON CONFLICT (university_id, slug) DO NOTHING;

-- ibu/faculty_translations.csv (6 rows)
INSERT INTO faculty_translations
    (faculty_id, locale, name)
VALUES
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika'
        ),
        'bs', 'Fakultet za edukaciju i humanističke nauke'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika'
        ),
        'en', 'Faculty of Education and Humanities'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija'
        ),
        'bs', 'Fakultet za ekonomiju i društvene nauke'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija'
        ),
        'en', 'Faculty of Economics and Social Sciences'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo'
        ),
        'bs', 'Fakultet za inžinjering, prirodne i medicinske nauke'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo'
        ),
        'en', 'Faculty of Engineering, Natural and Medical Sciences'
    )
ON CONFLICT (faculty_id, locale) DO NOTHING;

-- ibu/programs.csv (12 rows)
INSERT INTO programs
    (faculty_id, slug, level, duration_semesters, ects, has_entrance_exam, teaching_language, status, deleted)
VALUES
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika'
        ),
        'graficki-dizajn-i-multimedija', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika'
        ),
        'digitalne-komunikacije-i-odnosi-s-javnoscu', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika'
        ),
        'filmska-i-video-produkcija', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija'
        ),
        'menadzment', 'bachelor', 6, 180, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija'
        ),
        'medunarodni-odnosi-i-evropske-studije', 'bachelor', 6, 180, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija'
        ),
        'bankarstvo-i-finansije', 'bachelor', 6, 180, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo'
        ),
        'informacione-tehnologije', 'bachelor', 6, 180, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo'
        ),
        'arhitektura', 'bachelor', 6, 180, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo'
        ),
        'genetika-i-bioinzenjering', 'bachelor', NULL, NULL, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo'
        ),
        'elektrotehnika-i-elektronika', 'bachelor', 6, 180, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo'
        ),
        'gradevinarstvo', 'bachelor', NULL, NULL, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo'
        ),
        'stomatologija', 'integrated', 12, 360, NULL, 'en', 'published', false
    )
ON CONFLICT (faculty_id, slug) DO NOTHING;

-- ibu/program_translations.csv (24 rows)
INSERT INTO program_translations
    (program_id, locale, name, content)
VALUES
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'graficki-dizajn-i-multimedija'
        ),
        'bs', 'Grafički dizajn i multimedija', 'Studij prvog ciklusa „Grafički dizajn i multimedija“ traje 8 semestara i nosi 240 ECTS bodova. Pored redovnog studija, dostupan je i studij na daljinu.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'graficki-dizajn-i-multimedija'
        ),
        'en', 'Graphic Design and Multimedia', 'The bachelor’s programme in Graphic Design and Multimedia lasts 8 semesters and carries 240 ECTS credits. Students can study full time or by distance learning.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'digitalne-komunikacije-i-odnosi-s-javnoscu'
        ),
        'bs', 'Digitalne komunikacije i odnosi s javnošću', 'Studij prvog ciklusa „Digitalne komunikacije i odnosi s javnošću“ traje 8 semestara i nosi 240 ECTS bodova. Pored redovnog studija, dostupan je i studij na daljinu.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'digitalne-komunikacije-i-odnosi-s-javnoscu'
        ),
        'en', 'Digital Communications and Public Relations', 'The bachelor’s programme in Digital Communications and Public Relations lasts 8 semesters and carries 240 ECTS credits. Students can study full time or by distance learning.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'filmska-i-video-produkcija'
        ),
        'bs', 'Filmska i video produkcija', 'Studij prvog ciklusa „Filmska i video produkcija“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'filmska-i-video-produkcija'
        ),
        'en', 'Film and Video Production', 'The bachelor’s programme in Film and Video Production lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'menadzment'
        ),
        'bs', 'Menadžment', 'Studij prvog ciklusa „Menadžment“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'menadzment'
        ),
        'en', 'Management', 'The bachelor’s programme in Management lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'medunarodni-odnosi-i-evropske-studije'
        ),
        'bs', 'Međunarodni odnosi i evropske studije', 'Studij prvog ciklusa „Međunarodni odnosi i evropske studije“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'medunarodni-odnosi-i-evropske-studije'
        ),
        'en', 'International Relations and European Studies', 'The bachelor’s programme in International Relations and European Studies lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'bankarstvo-i-finansije'
        ),
        'bs', 'Bankarstvo i finansije', 'Studij prvog ciklusa „Bankarstvo i finansije“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'bankarstvo-i-finansije'
        ),
        'en', 'Banking and Finance', 'The bachelor’s programme in Banking and Finance lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'informacione-tehnologije'
        ),
        'bs', 'Informacijske tehnologije', 'Studij prvog ciklusa „Informacijske tehnologije“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'informacione-tehnologije'
        ),
        'en', 'Information Technology', 'The bachelor’s programme in Information Technology lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'arhitektura'
        ),
        'bs', 'Arhitektura', 'Studij prvog ciklusa „Arhitektura“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'arhitektura'
        ),
        'en', 'Architecture', 'The bachelor’s programme in Architecture lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'genetika-i-bioinzenjering'
        ),
        'bs', 'Genetika i bioinžinjering', 'Studij prvog ciklusa „Genetika i bioinžinjering“ ima 80 mjesta u upisnom planu za 2026/27. godinu.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'genetika-i-bioinzenjering'
        ),
        'en', 'Genetics and Bioengineering', 'This bachelor’s programme in Genetics and Bioengineering has 80 places in the 2026/27 intake.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'elektrotehnika-i-elektronika'
        ),
        'bs', 'Elektrotehnika', 'Studij prvog ciklusa „Elektrotehnika“ traje 6 semestara i nosi 180 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'elektrotehnika-i-elektronika'
        ),
        'en', 'Electrical Engineering', 'The bachelor’s programme in Electrical Engineering lasts 6 semesters and carries 180 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'gradevinarstvo'
        ),
        'bs', 'Građevinarstvo', 'Studij prvog ciklusa „Građevinarstvo“ ima 65 mjesta u upisnom planu za 2026/27. godinu.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'gradevinarstvo'
        ),
        'en', 'Civil Engineering', 'This bachelor’s programme in Civil Engineering has 65 places in the 2026/27 intake.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'stomatologija'
        ),
        'bs', 'Stomatologija', 'Integrisani studij „Stomatologija“ traje 12 semestara i nosi 360 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'stomatologija'
        ),
        'en', 'Dentistry', 'The integrated programme in Dentistry lasts 12 semesters and carries 360 ECTS credits.'
    )
ON CONFLICT (program_id, locale) DO NOTHING;

-- ibu/program_offerings.csv (48 rows)
INSERT INTO program_offerings
    (program_id, academic_year_start, study_mode, funding_type, quota, annual_tuition_domestic_bam, annual_tuition_foreign_bam, updated_by)
VALUES
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'graficki-dizajn-i-multimedija'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'graficki-dizajn-i-multimedija'
        ),
        2026, 'full_time', 'self_funded', 120, 7000.00, 10000.00, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'graficki-dizajn-i-multimedija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'graficki-dizajn-i-multimedija'
        ),
        2026, 'distance', 'self_funded', 10, 7000.00, 10000.00, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'digitalne-komunikacije-i-odnosi-s-javnoscu'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'digitalne-komunikacije-i-odnosi-s-javnoscu'
        ),
        2026, 'full_time', 'self_funded', 50, 7000.00, 10000.00, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'digitalne-komunikacije-i-odnosi-s-javnoscu'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'digitalne-komunikacije-i-odnosi-s-javnoscu'
        ),
        2026, 'distance', 'self_funded', 5, 7000.00, 10000.00, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'filmska-i-video-produkcija'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'filmska-i-video-produkcija'
        ),
        2026, 'full_time', 'self_funded', 50, 10000.00, 20000.00, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'filmska-i-video-produkcija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'humanistika' AND p.slug = 'filmska-i-video-produkcija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'menadzment'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'menadzment'
        ),
        2026, 'full_time', 'self_funded', 110, 7000.00, 10000.00, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'menadzment'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'menadzment'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'medunarodni-odnosi-i-evropske-studije'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'medunarodni-odnosi-i-evropske-studije'
        ),
        2026, 'full_time', 'self_funded', 50, 7000.00, 10000.00, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'medunarodni-odnosi-i-evropske-studije'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'medunarodni-odnosi-i-evropske-studije'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'bankarstvo-i-finansije'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'bankarstvo-i-finansije'
        ),
        2026, 'full_time', 'self_funded', 50, 7000.00, 10000.00, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'bankarstvo-i-finansije'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'ekonomija' AND p.slug = 'bankarstvo-i-finansije'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'informacione-tehnologije'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'informacione-tehnologije'
        ),
        2026, 'full_time', 'self_funded', 200, 7000.00, 10000.00, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'informacione-tehnologije'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'informacione-tehnologije'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'arhitektura'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'arhitektura'
        ),
        2026, 'full_time', 'self_funded', 100, 7000.00, 10000.00, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'arhitektura'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'arhitektura'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'genetika-i-bioinzenjering'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'genetika-i-bioinzenjering'
        ),
        2026, 'full_time', 'self_funded', 60, 7000.00, 10000.00, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'genetika-i-bioinzenjering'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'genetika-i-bioinzenjering'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'elektrotehnika-i-elektronika'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'elektrotehnika-i-elektronika'
        ),
        2026, 'full_time', 'self_funded', 60, 7000.00, 10000.00, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'elektrotehnika-i-elektronika'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'elektrotehnika-i-elektronika'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'gradevinarstvo'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'gradevinarstvo'
        ),
        2026, 'full_time', 'self_funded', 50, 7000.00, 10000.00, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'gradevinarstvo'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'gradevinarstvo'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'stomatologija'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'stomatologija'
        ),
        2026, 'full_time', 'self_funded', 120, 12000.00, 20000.00, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'stomatologija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IBU' AND f.slug = 'inzenjerstvo' AND p.slug = 'stomatologija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    )
ON CONFLICT (program_id, academic_year_start, study_mode, funding_type) DO NOTHING;

-- ssst/universities.csv (1 row)
INSERT INTO universities
    (code, slug, sector, status, address, latitude, longitude, place_id, logo_url, backdrop_url, website_url, contact_email, contact_phone, deleted)
VALUES
    ('SSST', 'ssst', 'private', 'published', 'Hrasnička cesta 3a, 71000 Sarajevo', 43.8238535, 18.3084046, 'ChIJ_VFctxPKWEcR8FPqkp9ElXU', '/assets/ssst/logo.svg', '/assets/ssst/backdrop', 'https://ssst.edu.ba/', 'administration@ssst.edu.ba', '+387 33 975 002', false)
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

-- ssst/faculties.csv (5 rows)
INSERT INTO faculties
    (university_id, slug, status, latitude, longitude, place_id, deleted)
VALUES
    (
        (SELECT id FROM universities WHERE code = 'SSST'),
        'racunarstvo', 'published', 43.8238535, 18.3084046, 'ChIJ_VFctxPKWEcR8FPqkp9ElXU', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'SSST'),
        'informacioni-sistemi', 'published', 43.8238535, 18.3084046, 'ChIJ_VFctxPKWEcR8FPqkp9ElXU', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'SSST'),
        'ekonomija', 'published', 43.8238535, 18.3084046, 'ChIJ_VFctxPKWEcR8FPqkp9ElXU', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'SSST'),
        'politologija', 'published', 43.8238535, 18.3084046, 'ChIJ_VFctxPKWEcR8FPqkp9ElXU', false
    ),
    (
        (SELECT id FROM universities WHERE code = 'SSST'),
        'medicina', 'published', 43.8238535, 18.3084046, 'ChIJ_VFctxPKWEcR8FPqkp9ElXU', false
    )
ON CONFLICT (university_id, slug) DO NOTHING;

-- ssst/faculty_translations.csv (10 rows)
INSERT INTO faculty_translations
    (faculty_id, locale, name)
VALUES
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo'
        ),
        'bs', 'Fakultet za kompjuterske nauke'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo'
        ),
        'en', 'Faculty of Computer Science'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'informacioni-sistemi'
        ),
        'bs', 'Fakultet za informacione sisteme'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'informacioni-sistemi'
        ),
        'en', 'Faculty of Information Systems'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'ekonomija'
        ),
        'bs', 'Fakultet za ekonomiju'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'ekonomija'
        ),
        'en', 'Faculty of Economics'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'politologija'
        ),
        'bs', 'Fakultet za političke nauke i međunarodne odnose'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'politologija'
        ),
        'en', 'Faculty of Political Science and International Relations'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina'
        ),
        'bs', 'Medicinski fakultet'
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina'
        ),
        'en', 'Faculty of Medicine'
    )
ON CONFLICT (faculty_id, locale) DO NOTHING;

-- ssst/programs.csv (9 rows)
INSERT INTO programs
    (faculty_id, slug, level, duration_semesters, ects, has_entrance_exam, teaching_language, status, deleted)
VALUES
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo'
        ),
        'racunarske-nauke', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo'
        ),
        'dizajn-i-razvoj-videoigara', 'bachelor', 6, 180, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'informacioni-sistemi'
        ),
        'informacioni-sistemi', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'ekonomija'
        ),
        'ekonomija', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'politologija'
        ),
        'politicke-nauke-i-medunarodni-odnosi', 'bachelor', 8, 240, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina'
        ),
        'medicina', 'integrated', 12, 360, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina'
        ),
        'stomatologija', 'integrated', 12, 360, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina'
        ),
        'farmacija', 'integrated', 10, 300, NULL, 'en', 'published', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina'
        ),
        'zdravstveni-studij-smjer-radioloske-tehnologije', 'bachelor', NULL, NULL, NULL, 'en', 'published', false
    )
ON CONFLICT (faculty_id, slug) DO NOTHING;

-- ssst/program_translations.csv (18 rows)
INSERT INTO program_translations
    (program_id, locale, name, content)
VALUES
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'racunarske-nauke'
        ),
        'bs', 'Kompjuterske nauke', 'Studij prvog ciklusa „Kompjuterske nauke“ traje 8 semestara i nosi 240 ECTS bodova. Ovaj program i Dizajn i razvoj video igara dijele kvotu od 60 mjesta.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'racunarske-nauke'
        ),
        'en', 'Computer Science', 'The bachelor’s programme in Computer Science lasts 8 semesters and carries 240 ECTS credits. The 60 places are shared with Game Design and Development.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'dizajn-i-razvoj-videoigara'
        ),
        'bs', 'Dizajn i razvoj video igara', 'Studij prvog ciklusa „Dizajn i razvoj video igara“ traje 6 semestara i nosi 180 ECTS bodova. U izvođenju programa učestvuje i Sarajevska filmska akademija. Ovaj program i Kompjuterske nauke dijele kvotu od 60 mjesta.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'dizajn-i-razvoj-videoigara'
        ),
        'en', 'Game Design and Development', 'The bachelor’s programme in Game Design and Development lasts 6 semesters and carries 180 ECTS credits. The programme is offered in partnership with the Sarajevo Film Academy. The 60 places are shared with Computer Science.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'informacioni-sistemi' AND p.slug = 'informacioni-sistemi'
        ),
        'bs', 'Informacioni sistemi', 'Studij prvog ciklusa „Informacioni sistemi“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'informacioni-sistemi' AND p.slug = 'informacioni-sistemi'
        ),
        'en', 'Information Systems', 'The bachelor’s programme in Information Systems lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'ekonomija' AND p.slug = 'ekonomija'
        ),
        'bs', 'Ekonomija', 'Studij prvog ciklusa „Ekonomija“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'ekonomija' AND p.slug = 'ekonomija'
        ),
        'en', 'Economics', 'The bachelor’s programme in Economics lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'politologija' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi'
        ),
        'bs', 'Političke nauke i međunarodni odnosi', 'Studij prvog ciklusa „Političke nauke i međunarodni odnosi“ traje 8 semestara i nosi 240 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'politologija' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi'
        ),
        'en', 'Political Science and International Relations', 'The bachelor’s programme in Political Science and International Relations lasts 8 semesters and carries 240 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'medicina'
        ),
        'bs', 'Opšta medicina', 'Integrisani studij opšte medicine traje 12 semestara i nosi najmanje 360 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'medicina'
        ),
        'en', 'General Medicine', 'The integrated General Medicine programme lasts 12 semesters and carries at least 360 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'stomatologija'
        ),
        'bs', 'Stomatologija', 'Integrisani studij „Stomatologija“ traje 12 semestara i nosi 360 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'stomatologija'
        ),
        'en', 'Dentistry', 'The integrated programme in Dentistry lasts 12 semesters and carries 360 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'farmacija'
        ),
        'bs', 'Farmacija', 'Integrisani studij „Farmacija“ traje 10 semestara i nosi 300 ECTS bodova.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'farmacija'
        ),
        'en', 'Pharmacy', 'The integrated programme in Pharmacy lasts 10 semesters and carries 300 ECTS credits.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'zdravstveni-studij-smjer-radioloske-tehnologije'
        ),
        'bs', 'Zdravstveni studij (smjer radiološke tehnologije)', 'Za smjer radiološke tehnologije na prvom ciklusu zdravstvenog studija predviđeno je 20 mjesta u akademskoj 2026/27. godini.'
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'zdravstveni-studij-smjer-radioloske-tehnologije'
        ),
        'en', 'Health Studies (Radiological Technologies)', 'This bachelor’s programme in Health Studies (Radiological Technologies) has 20 places in the 2026/27 intake.'
    )
ON CONFLICT (program_id, locale) DO NOTHING;

-- ssst/program_offerings.csv (36 rows)
INSERT INTO program_offerings
    (program_id, academic_year_start, study_mode, funding_type, quota, annual_tuition_domestic_bam, annual_tuition_foreign_bam, updated_by)
VALUES
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'racunarske-nauke'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'racunarske-nauke'
        ),
        2026, 'full_time', 'self_funded', NULL, 11343.80, 15646.65, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'racunarske-nauke'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'racunarske-nauke'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'dizajn-i-razvoj-videoigara'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'dizajn-i-razvoj-videoigara'
        ),
        2026, 'full_time', 'self_funded', NULL, 15255.45, 15255.45, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'dizajn-i-razvoj-videoigara'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'racunarstvo' AND p.slug = 'dizajn-i-razvoj-videoigara'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'informacioni-sistemi' AND p.slug = 'informacioni-sistemi'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'informacioni-sistemi' AND p.slug = 'informacioni-sistemi'
        ),
        2026, 'full_time', 'self_funded', NULL, 11343.80, 15646.65, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'informacioni-sistemi' AND p.slug = 'informacioni-sistemi'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'informacioni-sistemi' AND p.slug = 'informacioni-sistemi'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'ekonomija' AND p.slug = 'ekonomija'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'ekonomija' AND p.slug = 'ekonomija'
        ),
        2026, 'full_time', 'self_funded', NULL, 11343.80, 15646.65, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'ekonomija' AND p.slug = 'ekonomija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'ekonomija' AND p.slug = 'ekonomija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'politologija' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'politologija' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi'
        ),
        2026, 'full_time', 'self_funded', NULL, 11343.80, 15646.65, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'politologija' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'politologija' AND p.slug = 'politicke-nauke-i-medunarodni-odnosi'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'medicina'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'medicina'
        ),
        2026, 'full_time', 'self_funded', NULL, 15451.05, 25816.95, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'medicina'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'medicina'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'stomatologija'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'stomatologija'
        ),
        2026, 'full_time', 'self_funded', NULL, 15451.05, 25816.95, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'stomatologija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'stomatologija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'farmacija'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'farmacija'
        ),
        2026, 'full_time', 'self_funded', NULL, 15451.05, 25816.95, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'farmacija'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'farmacija'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'zdravstveni-studij-smjer-radioloske-tehnologije'
        ),
        2026, 'full_time', 'budget', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'zdravstveni-studij-smjer-radioloske-tehnologije'
        ),
        2026, 'full_time', 'self_funded', NULL, 9583.57, 9583.57, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'zdravstveni-studij-smjer-radioloske-tehnologije'
        ),
        2026, 'part_time', 'self_funded', 0, NULL, NULL, NULL
    ),
    (
        (
            SELECT p.id
            FROM programs p
            JOIN faculties f ON f.id = p.faculty_id
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'SSST' AND f.slug = 'medicina' AND p.slug = 'zdravstveni-studij-smjer-radioloske-tehnologije'
        ),
        2026, 'distance', 'self_funded', 0, NULL, NULL, NULL
    )
ON CONFLICT (program_id, academic_year_start, study_mode, funding_type) DO NOTHING;

COMMIT;
