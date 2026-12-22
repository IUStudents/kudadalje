-- KudaDalje catalog / UNSA / programs
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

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
        'nastavnicki-odsjek', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu'
        ),
        'slikarstvo', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu'
        ),
        'kiparstvo', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu'
        ),
        'grafika', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu'
        ),
        'graficki-dizajn', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu'
        ),
        'produkt-dizajn', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'alu'
        ),
        'konzervacija-i-restauracija', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu'
        ),
        'odsjek-za-glumu', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu'
        ),
        'odsjek-za-produkciju-i-menadzment-u-oblasti-scenskih-umjetnosti', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu'
        ),
        'odsjek-za-reziju', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu'
        ),
        'odsjek-za-reziju-av-usmjerenje', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'asu'
        ),
        'odsjek-za-dramaturgiju', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'af'
        ),
        'arhitektura', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa'
        ),
        'ekonomija', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa'
        ),
        'menadzment', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa'
        ),
        'menadzment-na-engleskom-jeziku', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa'
        ),
        'poslovno-upravljanje', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'efsa'
        ),
        'sarajevo-business-school', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf'
        ),
        'automatika-i-elektronika', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf'
        ),
        'elektroenergetika', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf'
        ),
        'racunarstvo-i-informatika', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf'
        ),
        'telekomunikacije', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'etf'
        ),
        'nauka-o-podacima-i-umjetna-inteligencija', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fin'
        ),
        'islamska-teologija', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fin'
        ),
        'islamska-vjeronauka-i-religijska-pedagogija', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss'
        ),
        'kriminalistika', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss'
        ),
        'kriminologija', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss'
        ),
        'sigurnosne-studije', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fkkss'
        ),
        'upravljanje-u-kriznim-situacijama', 'integrated', 10, 300, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn'
        ),
        'medunarodni-odnosi', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn'
        ),
        'upravljanje-drzavom', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn'
        ),
        'odsjek-sociologija', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn'
        ),
        'odsjek-zurnalistika-komunikologija', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn'
        ),
        'odsjek-sigurnosne-i-mirovne-studije-180-ects', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn'
        ),
        'odsjek-socijalni-rad', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fpn'
        ),
        'odsjek-sigurnosne-i-mirovne-studije-240-ects', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto'
        ),
        'kinezioloska-edukacija', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto'
        ),
        'menadzment-u-sportu-sportski-turizam-i-sportska-rekreacija', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fasto'
        ),
        'primijenjena-kineziologija', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk'
        ),
        'cestovni-saobracaj', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk'
        ),
        'zeljeznicki-saobracaj', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk'
        ),
        'zrakoplovni-saobracaj', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk'
        ),
        'komunikacijske-tehnologije', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk'
        ),
        'postansko-logisticke-tehnologije', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fsk'
        ),
        'kompjuterske-i-informacijske-tehnologije', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs'
        ),
        'fizioterapija', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs'
        ),
        'laboratorijske-tehnologije', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs'
        ),
        'radioloske-tehnologije', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs'
        ),
        'sanitarno-inzinjerstvo', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs'
        ),
        'zdravstvena-njega', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs'
        ),
        'zdravstveni-nutricionizam-i-dietetika', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fzs'
        ),
        'babicarstvo-primaljstvo', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ffsa'
        ),
        'farmacija', 'integrated', 10, 300, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-engleski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-engleski-jezik-i-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-druga-studijska-grupa-i-engleski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-bosanski-hrvatski-i-srpski-jezik-i-knjizevnosti-naroda-bosne-i-hercegovine', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-bosanski-hrvatski-i-srpski-jezik-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-filozofija', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-filozofija-i-sociologija', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-filozofija-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-sociologija', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-sociologija-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-njemacki-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-njemacki-jezik-i-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-historija', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-historija-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-historija-umjetnosti-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-druga-studijska-grupa-i-historija-umjetnosti', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-arheologija', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-arheologija-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-knjizevnosti-naroda-bosne-i-hercegovine-i-bosanski-hrvatski-i-srpski-jezik-nastavnicki-smjer', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-knjizevnosti-naroda-bosne-i-hercegovine-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-komparativna-knjizevnost-i-informacijske-nauke-bibliotekarstvo', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-komparativna-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-informacijske-nauke-bibliotekarstvo-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-komparativna-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-arapski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-turski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-perzijski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-arapski-i-perzijski-jezik-i-knjizevnost-oba-redoslijeda', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-arapski-i-turski-jezik-i-knjizevnost-oba-redoslijeda', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-turski-i-perzijski-jezik-i-knjizevnost-oba-redoslijeda', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-arapski-jezik-i-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-turski-jezik-i-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-perzijski-jezik-i-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-pedagogija', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-pedagogija-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-specijalna-pedagogija', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-psihologija', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-francuski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-italijanski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-francuski-jezik-i-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-francuski-jezik-i-knjizevnost-i-italijanski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-italijanski-jezik-i-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-latinski-jezik-i-rimska-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'jednopredmetni-studij-ruski-jezik-i-knjizevnost', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ff'
        ),
        'dvopredmetni-studij-ruski-jezik-i-knjizevnost-i-druga-studijska-grupa', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf'
        ),
        'gradevinarstvo', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'gf'
        ),
        'geodezija-i-geoinformatika', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'kbf'
        ),
        'filozofsko-teoloski-studij', 'integrated', 10, 300, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'masinski-proizvodni-inzinjering', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'industrijsko-inzinjerstvo-i-menadzment', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'energetika', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'procesno-i-okolinsko-inzinjerstvo', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'klimatizacija-grijanje-i-hladenje', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'tehnologije-drveta', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'motori-i-vozila', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'odbrambene-tehnologije', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mef'
        ),
        'masinske-konstrukcije', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf'
        ),
        'medicina', 'integrated', 12, 360, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mf'
        ),
        'medunarodni-studij-medicine', 'integrated', 12, 360, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'odsjek-za-kompoziciju', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'odsjek-za-dirigovanje', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'odsjek-za-solo-pjevanje', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'klavir', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'udaraljke', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'violina', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'viola', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'violoncelo', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'kontrabas', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'gitara', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'flauta', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'klarinet', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'horna', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'saksofon', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'truba', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'fagot', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'harmonika', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'muzikologija', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'etnomuzikologija', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'mas'
        ),
        'odsjek-za-muzicku-teoriju-i-pedagogiju', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf'
        ),
        'odsjek-za-predskolski-odgoj', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf'
        ),
        'odsjek-za-razrednu-nastavu', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf'
        ),
        'odsjek-za-kulturu-zivljenja-i-tehnicki-odgoj', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pf'
        ),
        'odsjek-za-edukaciju-i-rehabilitaciju', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf'
        ),
        'ratarstvo-povrtlarstvo', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf'
        ),
        'vocarstvo-vinogradarstvo', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf'
        ),
        'animalna-proizvodnja', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf'
        ),
        'ekonomika-agroindustrije', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf'
        ),
        'prehrambene-tehnologije', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'ppf'
        ),
        'nutricionizam', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pravo'
        ),
        'pravo', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'biologija-nastavnicki-smjer', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'smjer-biohemija-i-fiziologija', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'smjer-ekologija', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'smjer-genetika', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'smjer-mikrobiologija', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'fizika', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'fizika-i-informatika-u-obrazovanju', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'fizika-u-obrazovanju', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'geografija-nastavnicki-smjer', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'regionalno-i-prostorno-planiranje', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'turizam', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'zastita-zivotne-sredine', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'hemija-opsti-smjer', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'hemija-nastavnicki-smjer', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'kontrola-kvaliteta-i-zastita-okolisa', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'matematicke-i-kompjuterske-nauke-opci-smjer', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'primijenjena-matematika', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'nastavnicki-smjer-matematika', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'nastavnicki-smjer-matematika-i-informatika', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'pmf'
        ),
        'kompjuterske-nauke', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf'
        ),
        'integrirani-studij-dentalne-medicine', 'integrated', 12, 360, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf'
        ),
        'integrirani-studij-dentalne-medicine-na-engleskom-jeziku', 'integrated', 12, 360, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sf'
        ),
        'dentalna-higijena-dualni-studij', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo'
        ),
        'odsjek-sumarstvo', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'sumarstvo'
        ),
        'odsjek-hortikultura', 'bachelor', 6, 180, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'vf'
        ),
        'veterinarska-medicina', 'integrated', 10, 300, NULL, 'bs', 'draft', false
    ),
    (
        (
            SELECT f.id
            FROM faculties f
            JOIN universities u ON u.id = f.university_id
            WHERE u.code = 'UNSA' AND f.slug = 'fu'
        ),
        'uprava', 'bachelor', 8, 240, NULL, 'bs', 'draft', false
    )
ON CONFLICT (faculty_id, slug) DO NOTHING;

COMMIT;
