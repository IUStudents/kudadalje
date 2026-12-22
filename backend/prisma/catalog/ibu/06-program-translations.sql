-- KudaDalje catalog / IBU / program_translations
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

INSERT INTO locales (code, name, sort_order) VALUES
    ('bs', 'Bosanski', 1),
    ('en', 'English', 2)
ON CONFLICT (code) DO NOTHING;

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

COMMIT;
