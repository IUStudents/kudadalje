-- KudaDalje catalog / UNSA / faculty_translations
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

INSERT INTO locales (code, name, sort_order) VALUES
    ('bs', 'Bosanski', 1),
    ('en', 'English', 2)
ON CONFLICT (code) DO NOTHING;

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

COMMIT;
