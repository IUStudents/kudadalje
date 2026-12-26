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
INSERT INTO users
    (id, username, locale, email, email_verified, first_name, last_name, display_name,
     bio, university_id, faculty_id, program_id, graduation_year, role,
     role_verified, status, time_zone, profile_visibility)
VALUES
    ('50000000-0000-4000-8000-000000000001', 'demo_student', 'en', 'demo.student@example.test', true, 'Amina', 'Demo', 'Amina Demo', 'Synthetic student profile for local testing.', '10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 2027, 'student', true, 'active', 'Europe/Sarajevo', 'public'),
    ('50000000-0000-4000-8000-000000000002', 'demo_alumni', 'bs', 'demo.alumni@example.test', true, 'Tarik', 'Sample', 'Tarik Sample', 'Synthetic alumnus profile for local testing.', '10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000003', 2023, 'alumni', true, 'active', 'Europe/Sarajevo', 'members'),
    ('50000000-0000-4000-8000-000000000003', 'demo_admin', 'en', 'demo.admin@example.test', true, 'Lejla', 'Moderator', 'Lejla Moderator', 'Synthetic moderator profile for local testing.', NULL, NULL, NULL, NULL, 'admin', true, 'active', 'Europe/Sarajevo', 'public')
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

INSERT INTO questions (id, university_id, author_id, title, body, status, pinned_at) VALUES
    ('60000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000001', 'How should I prepare for the first programming semester?', 'I have basic computer experience but have not written much code. Which topics and study habits helped you most?', 'visible', now() - interval '2 days'),
    ('60000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', '50000000-0000-4000-8000-000000000002', 'Koji su dobri načini za pronalazak prakse?', 'Zanima me kako studenti mogu početi graditi portfolio i pronaći prvu praksu tokom studija.', 'visible', NULL)
ON CONFLICT DO NOTHING;

INSERT INTO replies (id, question_id, parent_id, depth, author_id, body, status) VALUES
    ('70000000-0000-4000-8000-000000000001', '60000000-0000-4000-8000-000000000001', NULL, 0, '50000000-0000-4000-8000-000000000002', 'Start with variables, control flow, and small daily exercises. A tiny project you finish is more useful than a large project you abandon.', 'visible'),
    ('70000000-0000-4000-8000-000000000002', '60000000-0000-4000-8000-000000000001', '70000000-0000-4000-8000-000000000001', 1, '50000000-0000-4000-8000-000000000001', 'Thank you! I will try a small web app and keep notes as I learn.', 'visible'),
    ('70000000-0000-4000-8000-000000000003', '60000000-0000-4000-8000-000000000002', NULL, 0, '50000000-0000-4000-8000-000000000001', 'Počni s manjim projektom, dokumentuj ga i pitaj asistente za preporuke lokalnih kompanija.', 'visible')
ON CONFLICT DO NOTHING;

UPDATE questions SET accepted_reply_id = '70000000-0000-4000-8000-000000000001'
WHERE id = '60000000-0000-4000-8000-000000000001' AND accepted_reply_id IS NULL;

INSERT INTO question_votes (question_id, user_id, vote_value) VALUES
    ('60000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000002', 1),
    ('60000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000003', 1),
    ('60000000-0000-4000-8000-000000000002', '50000000-0000-4000-8000-000000000001', 1)
ON CONFLICT DO NOTHING;

INSERT INTO reply_votes (reply_id, user_id, vote_value) VALUES
    ('70000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000001', 1),
    ('70000000-0000-4000-8000-000000000003', '50000000-0000-4000-8000-000000000002', -1)
ON CONFLICT DO NOTHING;

INSERT INTO moderation_actions (id, question_id, moderator_id, action, reason) VALUES
    ('80000000-0000-4000-8000-000000000001', '60000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000003', 'pin', 'Pinned synthetic sample for feed testing.')
ON CONFLICT DO NOTHING;

INSERT INTO post_reports (id, question_id, reporter_id, reason, details) VALUES
    ('90000000-0000-4000-8000-000000000001', '60000000-0000-4000-8000-000000000002', '50000000-0000-4000-8000-000000000001', 'other', 'Synthetic open report for moderation UI testing.')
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
VALUES
    ('b0000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000003', 'admin', 'admin', 'seed_fixture_created', 'university', '10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '{"fixture":true}'::jsonb, '{"source":"local-seed"}'::jsonb)
ON CONFLICT DO NOTHING;

INSERT INTO login_events (id, user_id, attempted_identifier, event_type, ip, user_agent, browser, os, device_type) VALUES
    ('c0000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000001', 'demo.student@example.test', 'register', '127.0.0.1', 'KudaDalje local fixture', 'Other', 'Linux', 'desktop'),
    ('c0000000-0000-4000-8000-000000000002', '50000000-0000-4000-8000-000000000002', 'demo.alumni@example.test', 'login_success', '127.0.0.1', 'KudaDalje local fixture', 'Other', 'Linux', 'desktop')
ON CONFLICT DO NOTHING;

COMMIT;
