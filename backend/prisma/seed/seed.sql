-- Synthetic local/staging fixtures. Never run against production.
-- The Compose seed service exits without applying this file unless
-- SEED_TEST_USERS=true, and production deployments never invoke that service.
-- Stable IDs plus ON CONFLICT DO NOTHING make reruns idempotent/non-overwriting.
BEGIN;

INSERT INTO locales (code, name, sort_order) VALUES
    ('bs', 'Bosanski', 1),
    ('en', 'English', 2)
ON CONFLICT (code) DO NOTHING;

-- Active users make local login testable; the Argon2id hash matches the
-- documented password LocalDemo2026!. These accounts are never production data.
-- Academic affiliations resolve dynamically from the imported catalog (if present)
-- so this seed inserts no synthetic universities, faculties, or programs.
WITH student_program AS (
    SELECT f.university_id, p.faculty_id, p.id AS program_id
    FROM programs p
    JOIN faculties f ON f.id = p.faculty_id
    JOIN universities u ON u.id = f.university_id
    WHERE NOT u.deleted AND NOT f.deleted AND NOT p.deleted
    ORDER BY
        CASE
            WHEN u.code = 'UNSA' AND f.slug = 'etf' AND p.slug = 'racunarstvo-i-informatika' THEN 0
            WHEN u.code = 'UNSA' AND f.slug = 'etf' THEN 1
            WHEN u.code = 'UNSA' THEN 2
            ELSE 3
        END,
        u.code, f.slug, p.slug
    LIMIT 1
),
alumni_program AS (
    SELECT f.university_id, p.faculty_id, p.id AS program_id
    FROM programs p
    JOIN faculties f ON f.id = p.faculty_id
    JOIN universities u ON u.id = f.university_id
    WHERE NOT u.deleted AND NOT f.deleted AND NOT p.deleted
    ORDER BY
        CASE
            WHEN u.code = 'UNSA' AND f.slug = 'efsa' AND p.slug = 'ekonomija' THEN 0
            WHEN u.code = 'UNSA' AND f.slug = 'efsa' THEN 1
            WHEN u.code = 'UNSA' THEN 2
            ELSE 3
        END,
        u.code, f.slug, p.slug
    LIMIT 1
)
INSERT INTO users
    (id, username, locale, email, email_verified, first_name, last_name, display_name,
     bio, university_id, faculty_id, program_id, graduation_year, role,
     role_verified, status, time_zone, profile_visibility)
SELECT
    '50000000-0000-4000-8000-000000000001'::uuid, 'demo_student', 'en', 'demo.student@example.test', true,
    'Amina', 'Demo', 'Amina Demo', 'Synthetic student profile for local testing.',
    sp.university_id, sp.faculty_id, sp.program_id, 2027::smallint, 'student', true, 'active', 'Europe/Sarajevo', 'public'::user_profile_visibility
FROM (SELECT 1) AS _one
LEFT JOIN student_program sp ON true
UNION ALL
SELECT
    '50000000-0000-4000-8000-000000000002'::uuid, 'demo_alumni', 'bs', 'demo.alumni@example.test', true,
    'Tarik', 'Sample', 'Tarik Sample', 'Synthetic alumnus profile for local testing.',
    ap.university_id, ap.faculty_id, ap.program_id, 2023::smallint, 'alumni', true, 'active', 'Europe/Sarajevo', 'members'::user_profile_visibility
FROM (SELECT 1) AS _one
LEFT JOIN alumni_program ap ON true
UNION ALL
SELECT
    '50000000-0000-4000-8000-000000000003'::uuid, 'demo_admin', 'en', 'demo.admin@example.test', true,
    'Lejla', 'Moderator', 'Lejla Moderator', 'Synthetic moderator profile for local testing.',
    NULL::uuid, NULL::uuid, NULL::uuid, NULL::smallint, 'admin', true, 'active', 'Europe/Sarajevo', 'public'::user_profile_visibility
ON CONFLICT DO NOTHING;

-- Only fill a missing timezone on existing fixtures; preserve user edits.
UPDATE users
SET time_zone = 'Europe/Sarajevo'
WHERE id IN (
    '50000000-0000-4000-8000-000000000001',
    '50000000-0000-4000-8000-000000000002',
    '50000000-0000-4000-8000-000000000003'
) AND time_zone IS NULL;

INSERT INTO user_profile_link_services (key, name, logo_url, sort_order, is_active) VALUES
    ('website', 'Website', 'https://assets.example.test/demo/profile-link-website.svg', 1, true),
    ('linkedin', 'LinkedIn', 'https://assets.example.test/demo/profile-link-linkedin.svg', 2, true),
    ('github', 'GitHub', 'https://assets.example.test/demo/profile-link-github.svg', 3, true),
    ('scholar', 'Google Scholar', 'https://assets.example.test/demo/profile-link-scholar.svg', 4, true)
ON CONFLICT DO NOTHING;

INSERT INTO user_profile_links (user_id, position, service_key, href) VALUES
    ('50000000-0000-4000-8000-000000000001', 0, 'website', 'https://amina.demo.example.test'),
    ('50000000-0000-4000-8000-000000000001', 1, 'github', 'https://github.com/demo-student'),
    ('50000000-0000-4000-8000-000000000002', 0, 'linkedin', 'https://www.linkedin.com/in/demo-alumni'),
    ('50000000-0000-4000-8000-000000000002', 1, 'scholar', 'https://scholar.google.com/citations?user=demo-alumni')
ON CONFLICT DO NOTHING;

INSERT INTO user_notification_settings
    (user_id, enabled, logins, updates, marketing, mentions, universities, quiet, "from", "until")
VALUES
    ('50000000-0000-4000-8000-000000000001', true, true, true, false, true, true, true, '22:00', '08:00'),
    ('50000000-0000-4000-8000-000000000002', true, true, true, false, true, false, false, '22:00', '08:00'),
    ('50000000-0000-4000-8000-000000000003', false, false, false, false, false, false, false, '22:00', '08:00')
ON CONFLICT DO NOTHING;

INSERT INTO user_credentials (user_id, password_hash) VALUES
    ('50000000-0000-4000-8000-000000000001', '$argon2id$v=19$m=19456,t=2,p=1$KGIW7+UP/p9lBqQo+lEb/A$Uv4/W8YrLWDAacB79RTw5TXWSHzihEydL2J+GAEUlY4'),
    ('50000000-0000-4000-8000-000000000002', '$argon2id$v=19$m=19456,t=2,p=1$KGIW7+UP/p9lBqQo+lEb/A$Uv4/W8YrLWDAacB79RTw5TXWSHzihEydL2J+GAEUlY4'),
    ('50000000-0000-4000-8000-000000000003', '$argon2id$v=19$m=19456,t=2,p=1$KGIW7+UP/p9lBqQo+lEb/A$Uv4/W8YrLWDAacB79RTw5TXWSHzihEydL2J+GAEUlY4')
ON CONFLICT DO NOTHING;

INSERT INTO user_degrees (user_id, degree, awarded_year) VALUES
    ('50000000-0000-4000-8000-000000000001', 'bachelor', NULL),
    ('50000000-0000-4000-8000-000000000002', 'bachelor', 2023)
ON CONFLICT DO NOTHING;

WITH primary_university AS (
    SELECT id
    FROM universities
    WHERE NOT deleted
    ORDER BY CASE WHEN code = 'UNSA' THEN 0 ELSE 1 END, code
    LIMIT 1
),
secondary_university AS (
    SELECT id
    FROM universities
    WHERE NOT deleted
    ORDER BY
        CASE
            WHEN code = 'SSST' THEN 0
            WHEN code <> 'UNSA' THEN 1
            ELSE 2
        END,
        code
    LIMIT 1
)
INSERT INTO questions (id, university_id, author_id, title, body, status, pinned_at)
SELECT
    '60000000-0000-4000-8000-000000000001'::uuid,
    pu.id,
    '50000000-0000-4000-8000-000000000001'::uuid,
    'How should I prepare for the first programming semester?',
    'I have basic computer experience but have not written much code. Which topics and study habits helped you most?',
    'visible',
    now() - interval '2 days'
FROM primary_university pu
UNION ALL
SELECT
    '60000000-0000-4000-8000-000000000002'::uuid,
    su.id,
    '50000000-0000-4000-8000-000000000002'::uuid,
    'Koji su dobri načini za pronalazak prakse?',
    'Zanima me kako studenti mogu početi graditi portfolio i pronaći prvu praksu tokom studija.',
    'visible',
    NULL::timestamptz
FROM secondary_university su
ON CONFLICT DO NOTHING;

INSERT INTO replies (id, question_id, parent_id, depth, author_id, body, status)
SELECT v.id, v.question_id, v.parent_id, v.depth, v.author_id, v.body, v.status
FROM (
    VALUES
        ('70000000-0000-4000-8000-000000000001'::uuid, '60000000-0000-4000-8000-000000000001'::uuid, NULL::uuid, 0::smallint, '50000000-0000-4000-8000-000000000002'::uuid, 'Start with variables, control flow, and small daily exercises. A tiny project you finish is more useful than a large project you abandon.', 'visible'),
        ('70000000-0000-4000-8000-000000000002'::uuid, '60000000-0000-4000-8000-000000000001'::uuid, '70000000-0000-4000-8000-000000000001'::uuid, 1::smallint, '50000000-0000-4000-8000-000000000001'::uuid, 'Thank you! I will try a small web app and keep notes as I learn.', 'visible'),
        ('70000000-0000-4000-8000-000000000003'::uuid, '60000000-0000-4000-8000-000000000002'::uuid, NULL::uuid, 0::smallint, '50000000-0000-4000-8000-000000000001'::uuid, 'Počni s manjim projektom, dokumentuj ga i pitaj asistente za preporuke lokalnih kompanija.', 'visible')
) AS v(id, question_id, parent_id, depth, author_id, body, status)
WHERE EXISTS (SELECT 1 FROM questions q WHERE q.id = v.question_id)
ORDER BY v.depth, v.id
ON CONFLICT DO NOTHING;

UPDATE questions
SET accepted_reply_id = '70000000-0000-4000-8000-000000000001'
WHERE id = '60000000-0000-4000-8000-000000000001'
  AND accepted_reply_id IS NULL
  AND EXISTS (
      SELECT 1 FROM replies r
      WHERE r.id = '70000000-0000-4000-8000-000000000001'
        AND r.question_id = questions.id
  );

INSERT INTO question_votes (question_id, user_id, vote_value)
SELECT v.question_id, v.user_id, v.vote_value
FROM (
    VALUES
        ('60000000-0000-4000-8000-000000000001'::uuid, '50000000-0000-4000-8000-000000000002'::uuid, 1::smallint),
        ('60000000-0000-4000-8000-000000000001'::uuid, '50000000-0000-4000-8000-000000000003'::uuid, 1::smallint),
        ('60000000-0000-4000-8000-000000000002'::uuid, '50000000-0000-4000-8000-000000000001'::uuid, 1::smallint)
) AS v(question_id, user_id, vote_value)
WHERE EXISTS (SELECT 1 FROM questions q WHERE q.id = v.question_id)
ON CONFLICT DO NOTHING;

INSERT INTO reply_votes (reply_id, user_id, vote_value)
SELECT v.reply_id, v.user_id, v.vote_value
FROM (
    VALUES
        ('70000000-0000-4000-8000-000000000001'::uuid, '50000000-0000-4000-8000-000000000001'::uuid, 1::smallint),
        ('70000000-0000-4000-8000-000000000003'::uuid, '50000000-0000-4000-8000-000000000002'::uuid, -1::smallint)
) AS v(reply_id, user_id, vote_value)
WHERE EXISTS (SELECT 1 FROM replies r WHERE r.id = v.reply_id)
ON CONFLICT DO NOTHING;

INSERT INTO moderation_actions (id, question_id, moderator_id, action, reason)
SELECT v.id, v.question_id, v.moderator_id, v.action, v.reason
FROM (
    VALUES
        ('80000000-0000-4000-8000-000000000001'::uuid, '60000000-0000-4000-8000-000000000001'::uuid, '50000000-0000-4000-8000-000000000003'::uuid, 'pin', 'Pinned synthetic sample for feed testing.')
) AS v(id, question_id, moderator_id, action, reason)
WHERE EXISTS (SELECT 1 FROM questions q WHERE q.id = v.question_id)
ON CONFLICT DO NOTHING;

INSERT INTO post_reports (id, question_id, reporter_id, reason, details)
SELECT v.id, v.question_id, v.reporter_id, v.reason, v.details
FROM (
    VALUES
        ('90000000-0000-4000-8000-000000000001'::uuid, '60000000-0000-4000-8000-000000000002'::uuid, '50000000-0000-4000-8000-000000000001'::uuid, 'other', 'Synthetic open report for moderation UI testing.')
) AS v(id, question_id, reporter_id, reason, details)
WHERE EXISTS (SELECT 1 FROM questions q WHERE q.id = v.question_id)
ON CONFLICT DO NOTHING;

INSERT INTO quiz_results
    (id, user_id, r, i, a, s, e, c, holland_code, subjects, institution_type, language, budget, quiz_version)
VALUES
    ('demo-quiz-amin-2026', '50000000-0000-4000-8000-000000000001', 42, 91, 67, 54, 71, 83, 'ICE', ARRAY['mathematics', 'computing']::text[], 'any', 'en', 12000, 1),
    ('demo-quiz-tarik-2026', '50000000-0000-4000-8000-000000000002', 38, 68, 59, 82, 75, 62, 'SEC', ARRAY['business', 'communication']::text[], 'private', 'bs', 8000, 1)
ON CONFLICT DO NOTHING;

INSERT INTO survey_responses (id, survey_author, rating, survey_comment) VALUES
    ('a0000000-0000-4000-8000-000000000001', 'demo_student', 5, 'Synthetic feedback: the programme comparison view is easy to understand.'),
    ('a0000000-0000-4000-8000-000000000002', 'demo_alumni', 4, 'Synthetic feedback: add more translated programme descriptions.')
ON CONFLICT DO NOTHING;

INSERT INTO audit_log
    (id, actor_id, actor_type, actor_role, action, entity_type, entity_id, university_id, changes, metadata)
SELECT
    'b0000000-0000-4000-8000-000000000001'::uuid,
    '50000000-0000-4000-8000-000000000003'::uuid,
    'admin',
    'admin',
    'seed_fixture_created',
    'university',
    u.id,
    u.id,
    '{"fixture":true}'::jsonb,
    '{"source":"local-seed"}'::jsonb
FROM (
    SELECT id
    FROM universities
    WHERE NOT deleted
    ORDER BY CASE WHEN code = 'UNSA' THEN 0 ELSE 1 END, code
    LIMIT 1
) u
ON CONFLICT DO NOTHING;

INSERT INTO login_events (id, user_id, attempted_identifier, event_type, ip, user_agent, browser, os, device_type) VALUES
    ('c0000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000001', 'demo.student@example.test', 'register', '127.0.0.1', 'KudaDalje local fixture', 'Other', 'Linux', 'desktop'),
    ('c0000000-0000-4000-8000-000000000002', '50000000-0000-4000-8000-000000000002', 'demo.alumni@example.test', 'login_success', '127.0.0.1', 'KudaDalje local fixture', 'Other', 'Linux', 'desktop')
ON CONFLICT DO NOTHING;

COMMIT;
