-- KudaDalje catalog / UNSA / program_offerings
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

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

COMMIT;
