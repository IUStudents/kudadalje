-- KudaDalje catalog / UNSA / program_translations
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

INSERT INTO locales (code, name, sort_order) VALUES
    ('bs', 'Bosanski', 1),
    ('en', 'English', 2)
ON CONFLICT (code) DO NOTHING;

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

COMMIT;
