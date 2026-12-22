-- KudaDalje catalog / IUS / programs
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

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
        'racunarske-nauke-i-inzinjering', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'elektrotehnika-i-elektronika', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'genetika-i-bioinzinjering', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'masinstvo', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'arhitektura', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'softverski-inzinjering', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'umjetna-inteligencija-i-inzinjering-podataka', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'ekonomija', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'menadzment', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'politicke-nauke-i-medunarodni-odnosi', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'medunarodno-poslovanje-i-finansije', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'medunarodni-odnosi-i-diplomatija', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass'
        ),
        'engleski-jezik-i-knjizevnost', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass'
        ),
        'vizualne-umjetnosti-i-dizajn-vizualnih-komunikacija-vacd', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass'
        ),
        'psihologija', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass'
        ),
        'mediji-i-komunikacija', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law'
        ),
        'opce-pravo', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu'
        ),
        'engleski-jezik-i-knjizevnost-nastavnicki-smjer', 'integrated', 10, 300, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu'
        ),
        'turski-jezik-i-knjizevnost-nastavnicki-smjer', 'integrated', 10, 300, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'masinstvo-itu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'arhitektura-itu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'ekonomija-itu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'elektrotehnika-i-elektronika-komunikacije-itu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'racunarske-nauke-i-inzinjering-itu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'bioinzinjering-itu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'ekonomija-iu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'menadzment-iu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'politicke-nauke-i-medunarodni-odnosi-iu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'racunarske-nauke-i-inzinjering-iu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass'
        ),
        'engleski-jezik-i-knjizevnost-iu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law'
        ),
        'pravo-iu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'umjetna-inteligencija-i-inzinjering-podataka-iu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'racunarski-inzinjering-mu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fens'
        ),
        'bioinzinjering-mu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fedu'
        ),
        'engleski-jezik-i-knjizevnost-nastavnicki-smjer-mu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'law'
        ),
        'pravo-mu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fass'
        ),
        'psihologija-mu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fba'
        ),
        'menadzment-mu', 'bachelor', 8, 240, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms'
        ),
        'medicina', 'integrated', 12, 360, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms'
        ),
        'dentalna-medicina-sbu', 'integrated', 12, 360, NULL, 'en', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'IUS' AND f.slug = 'fms'
        ),
        'dentalna-medicina', 'integrated', 12, 360, NULL, 'en', 'draft', false
    )
ON CONFLICT (faculty_id, slug) DO NOTHING;

COMMIT;
