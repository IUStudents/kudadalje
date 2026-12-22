-- KudaDalje catalog / IUS / program_translations
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

INSERT INTO locales (code, name, sort_order) VALUES
    ('bs', 'Bosanski', 1),
    ('en', 'English', 2)
ON CONFLICT (code) DO NOTHING;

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

COMMIT;
