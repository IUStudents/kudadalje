-- KudaDalje catalog / SSST / program_translations
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

INSERT INTO locales (code, name, sort_order) VALUES
    ('bs', 'Bosanski', 1),
    ('en', 'English', 2)
ON CONFLICT (code) DO NOTHING;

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

COMMIT;
