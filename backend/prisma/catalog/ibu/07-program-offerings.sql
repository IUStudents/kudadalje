-- KudaDalje catalog / IBU / program_offerings
-- Requires the migrated PostgreSQL schema. New IDs use the uuidv7() default.
BEGIN;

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

COMMIT;
