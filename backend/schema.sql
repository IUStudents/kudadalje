-- LEGACY DESIGN REFERENCE ONLY. Deploy exclusively with prisma migrate deploy.
-- This SQL diverges from the canonical Prisma migration history; do not apply it.
-- KudaDalje.info: initial schema for an empty PostgreSQL 18+ database.
-- If the migration tool opens its own transaction, remove BEGIN and COMMIT.
--
-- Conventions
--   * Primary keys are UUIDv7. Exceptions: survey_responses uses random UUIDv4
--     for anonymity, join tables use composite keys, and profiles reuses user_id.
--   * Catalog rows are archived instead of deleted.
--   * Facts are columns. Translated prose is BS/EN JSON.
--   * Fastify enforces role permissions and the "Server rule" notes below.
BEGIN;

DO $$
BEGIN
    IF current_setting('server_version_num')::integer < 180000 THEN
        RAISE EXCEPTION 'PostgreSQL 18 or newer is required for uuidv7()';
    END IF;
    EXECUTE format('ALTER DATABASE %I SET timezone TO %L', current_database(), 'UTC');
END
$$;

-- Accent-insensitive search, e.g. unaccent(title) ILIKE unaccent(query).
SET LOCAL timezone TO 'UTC';

CREATE EXTENSION IF NOT EXISTS unaccent SCHEMA public;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE DOMAIN slug_text AS text
    CHECK (VALUE ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(VALUE) <= 120);

CREATE FUNCTION norm_text(t text) RETURNS text
    LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
    AS $$ SELECT replace(lower(public.unaccent('public.unaccent'::regdictionary, t)), 'dj', 'd') $$;

CREATE FUNCTION set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION replies_sync_question() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
old_vis integer := 0;
    new_vis integer := 0;
    delta   integer;
    qid     uuid;
BEGIN
    IF TG_OP = 'UPDATE' THEN
        IF NEW.question_id IS DISTINCT FROM OLD.question_id THEN
            RAISE EXCEPTION 'replies.question_id is immutable';
    END IF;
END IF;

    IF TG_OP IN ('UPDATE', 'DELETE') THEN
        old_vis := (OLD.status = 'visible')::int;
        qid := OLD.question_id;
END IF;
    IF TG_OP IN ('INSERT', 'UPDATE') THEN
        new_vis := (NEW.status = 'visible')::int;
        qid := NEW.question_id;
END IF;

    delta := new_vis - old_vis;
    IF delta = 0 THEN
        RETURN NULL;
END IF;

UPDATE questions
SET reply_count      = reply_count + delta,
    last_activity_at = CASE WHEN delta > 0
                                THEN GREATEST(last_activity_at, now())
                            ELSE last_activity_at END
WHERE id = qid;

RETURN NULL;
END $$;

CREATE OR REPLACE FUNCTION question_votes_sync_score() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
delta integer := 0;
    qid   uuid;
BEGIN
    IF TG_OP IN ('UPDATE', 'DELETE') THEN
        delta := delta - OLD.vote_value;
        qid := OLD.question_id;
END IF;
    IF TG_OP IN ('INSERT', 'UPDATE') THEN
        delta := delta + NEW.vote_value;
        qid := NEW.question_id;
END IF;

    IF delta <> 0 THEN
UPDATE questions SET score = score + delta WHERE id = qid;
END IF;
RETURN NULL;
END $$;

CREATE OR REPLACE FUNCTION reply_votes_sync_score() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
delta integer := 0;
    rid   uuid;
BEGIN
    IF TG_OP IN ('UPDATE', 'DELETE') THEN
        delta := delta - OLD.vote_value;
        rid := OLD.reply_id;
END IF;
    IF TG_OP IN ('INSERT', 'UPDATE') THEN
        delta := delta + NEW.vote_value;
        rid := NEW.reply_id;
END IF;

    IF delta <> 0 THEN
UPDATE replies SET score = score + delta WHERE id = rid;
END IF;
RETURN NULL;
END $$;

------------------------------------------------------------

CREATE TABLE locales (
    code text PRIMARY KEY CHECK (code ~ '^[a-z]{2}$'),
    name text NOT NULL,
    is_enabled boolean NOT NULL DEFAULT true,
    sort_order smallint NOT NULL
);
INSERT INTO locales (code, name, sort_order) VALUES
    ('bs', 'Bosanski', 1),
    ('en', 'English', 2);

CREATE TABLE universities (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    code text NOT NULL UNIQUE,
    slug slug_text NOT NULL UNIQUE,
    sector text NOT NULL CHECK (sector IN ('public', 'private')),
    status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    address text NOT NULL,
    latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    place_id text DEFAULT NULL,
    logo_url text UNIQUE NOT NULL,
    backdrop_url text UNIQUE NOT NULL,
    website_url text UNIQUE NOT NULL,
    contact_email text DEFAULT NULL,
    contact_phone text DEFAULT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    deleted boolean NOT NULL DEFAULT false,

    CONSTRAINT universities_published_assets CHECK (
        status <> 'published'
            OR (logo_url IS NOT NULL AND backdrop_url IS NOT NULL AND website_url IS NOT NULL)
        )
);

CREATE TABLE university_translations (
    university_id uuid NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
    locale text NOT NULL REFERENCES locales(code),
    name text NOT NULL CHECK (btrim(name) <> ''),
    about text,
    name_search text GENERATED ALWAYS AS (norm_text(name)) STORED,
    PRIMARY KEY (university_id, locale),
    UNIQUE (locale, name)
);
CREATE INDEX university_translations_name_trgm ON university_translations USING gin (name_search gin_trgm_ops);

CREATE TABLE faculties (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    university_id uuid NOT NULL REFERENCES universities(id) ON DELETE RESTRICT,
    slug slug_text NOT NULL,
    status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    place_id text DEFAULT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    deleted boolean NOT NULL DEFAULT false,
    UNIQUE (university_id, id),
    UNIQUE (university_id, slug)
);

CREATE TABLE faculty_translations (
    faculty_id uuid NOT NULL REFERENCES faculties(id) ON DELETE CASCADE,
    locale text NOT NULL REFERENCES locales(code),
    name text NOT NULL CHECK (btrim(name) <> ''),
    name_search text GENERATED ALWAYS AS (norm_text(name)) STORED,
    PRIMARY KEY (faculty_id, locale)
);
CREATE INDEX faculty_translations_name_trgm ON faculty_translations USING gin (name_search gin_trgm_ops);

CREATE TABLE programs (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    faculty_id uuid NOT NULL REFERENCES faculties(id) ON DELETE RESTRICT,
    slug slug_text NOT NULL,
    level text NOT NULL CHECK (level IN ('bachelor', 'master', 'doctorate', 'integrated')),
    duration_semesters smallint CHECK (duration_semesters BETWEEN 1 AND 14),
    ects smallint CHECK (ects > 0),
    has_entrance_exam boolean,
    teaching_language text NOT NULL CHECK (teaching_language IN ('bs', 'en')),
    status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    deleted boolean NOT NULL DEFAULT false,
    -- search columns
    name_search text GENERATED ALWAYS AS (norm_text(name || ' ' || name_bs)) STORED,
    content_tsv tsvector GENERATED ALWAYS AS (
        to_tsvector('simple', norm_text(content || ' ' || content_bs))
        ) STORED,

    UNIQUE (faculty_id, slug),
    UNIQUE (faculty_id, id)
);
CREATE INDEX programs_listing_idx ON programs (level, faculty_id) WHERE status = 'published' AND NOT deleted;

CREATE TABLE program_translations (
    program_id uuid NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
    locale text NOT NULL REFERENCES locales(code),
    name text NOT NULL CHECK (btrim(name) <> ''),
    content text NOT NULL CHECK (btrim(content) <> '' AND char_length(content) <= 1000),
    name_search text GENERATED ALWAYS AS (norm_text(name)) STORED,
    content_tsv tsvector GENERATED ALWAYS AS (to_tsvector('simple', norm_text(content))) STORED,
    PRIMARY KEY (program_id, locale)
);
CREATE INDEX programs_name_search_trgm ON program_translations USING gin (name_search gin_trgm_ops);
CREATE TABLE users (
                       id uuid PRIMARY KEY DEFAULT uuidv7(),
                       username text UNIQUE NOT NULL CONSTRAINT users_username_check CHECK (username ~ '^[A-Za-z0-9_]{3,30}$'),
    locale text NOT NULL DEFAULT 'bs' REFERENCES locales(code),

    email text UNIQUE NOT NULL
        CONSTRAINT users_email_check
            CHECK (email = btrim(email) AND email = lower(email) AND char_length(email) BETWEEN 3 AND 254),
    email_verified boolean NOT NULL DEFAULT false,

    first_name text NOT NULL
        CONSTRAINT users_first_name_check
            CHECK (char_length(btrim(first_name)) > 0 AND char_length(first_name) <= 50),
    last_name text NOT NULL
        CONSTRAINT users_last_name_check
            CHECK (char_length(btrim(last_name)) > 0 AND char_length(last_name) <= 50),
    display_name text NOT NULL
        CONSTRAINT users_display_name_check
            CHECK (char_length(btrim(display_name)) > 0 AND char_length(display_name) <= 101),
    birthday date,

    avatar_url text,
    bio text CONSTRAINT users_bio_check CHECK (char_length(bio) <= 500),

    university_id uuid,
    faculty_id uuid,
    program_id uuid,
    graduation_year smallint
        CONSTRAINT users_graduation_year_check CHECK (graduation_year BETWEEN 1926 AND 2100),

    role text NOT NULL DEFAULT 'user'
        CONSTRAINT users_role_check
            CHECK (role IN ('user', 'student', 'alumni', 'eif', 'moderator', 'admin')),
    role_verified boolean NOT NULL DEFAULT false,

    job text CONSTRAINT users_job_check CHECK (char_length(job) <= 100),
    employer text CONSTRAINT users_employer_check CHECK (char_length(employer) <= 150),
    name_prefix text
    CONSTRAINT users_name_prefix_check
        CHECK (name_prefix IN ('mr', 'mrs', 'ms', 'prof', 'assoc_prof', 'asst_prof', 'sr_ta', 'ta')),
    professional_title text
        CONSTRAINT users_professional_title_check
            CHECK (
                professional_title IS NULL
                OR (professional_title = 'primarius' AND role IN ('alumni', 'eif'))
            ),

    status text NOT NULL DEFAULT 'pending'
        CONSTRAINT users_status_check
            CHECK (status IN ('pending', 'active', 'suspended', 'deactivated')),
    last_login_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT users_eif_fields_check
        CHECK (role IN ('student', 'alumni', 'eif') OR num_nonnulls(job, employer) = 0),
    CONSTRAINT users_faculty_fkey
        FOREIGN KEY (university_id, faculty_id)
        REFERENCES faculties (university_id, id) ON DELETE RESTRICT,
    CONSTRAINT users_program_fkey
        FOREIGN KEY (faculty_id, program_id)
        REFERENCES programs (faculty_id, id) ON DELETE RESTRICT,
    CONSTRAINT users_study_check CHECK (
        (faculty_id IS NULL OR university_id IS NOT NULL) AND
        (program_id IS NULL OR faculty_id IS NOT NULL)
    ),
    CONSTRAINT users_teaching_title_check
    CHECK (
        name_prefix IS NULL
        OR name_prefix NOT IN ('prof', 'assoc_prof', 'asst_prof', 'sr_ta', 'ta')
        OR role IN ('alumni', 'eif', 'moderator', 'admin')
    )
);

CREATE INDEX programs_content_tsv_idx  ON program_translations USING gin (content_tsv);

CREATE TABLE program_offerings (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    program_id uuid NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
    academic_year_start smallint NOT NULL CHECK (academic_year_start BETWEEN 2000 AND 2100),
    study_mode text NOT NULL CHECK (study_mode IN ('full_time', 'part_time')),
    funding_type text NOT NULL CHECK (funding_type IN ('state_funded', 'self_financed', 'combined')),
    quota integer CHECK (quota >= 0),
    annual_tuition_domestic_bam numeric(10,2) CHECK (annual_tuition_domestic_bam >= 0),
    annual_tuition_foreign_bam  numeric(10,2) CHECK (annual_tuition_foreign_bam >= 0),
    updated_by uuid REFERENCES users(id) ON DELETE SET NULL,
    updated_at timestamptz NOT NULL DEFAULT now(),

    UNIQUE (program_id, academic_year_start, study_mode, funding_type),

    CONSTRAINT offerings_foreign_tuition_self_financed_only
       CHECK (funding_type = 'self_financed' OR annual_tuition_foreign_bam IS NULL),

    CONSTRAINT offerings_combined_has_no_tuition
       CHECK (funding_type <> 'combined'
           OR (annual_tuition_domestic_bam IS NULL AND annual_tuition_foreign_bam IS NULL)),

    CONSTRAINT offerings_combined_exclusive
       EXCLUDE USING gist (
            program_id WITH =,
            academic_year_start WITH =,
            study_mode WITH =,
            (funding_type = 'combined') WITH <>
        )
);
CREATE UNIQUE INDEX users_username_idx ON users (username);
CREATE INDEX users_faculty_idx ON users (faculty_id) WHERE faculty_id IS NOT NULL;
CREATE INDEX users_program_idx ON users (program_id) WHERE program_id IS NOT NULL;
CREATE INDEX users_university_code_idx ON users (university_code);

CREATE TABLE user_degrees (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    degree text NOT NULL CONSTRAINT user_degrees_degree_check CHECK (degree IN (
        'bachelor', 'master', 'master_of_science', 'specialist',
        'doctor_of_medicine', 'doctor_of_dental_medicine', 'doctorate')),
    awarded_year smallint CONSTRAINT user_degrees_year_check CHECK (awarded_year BETWEEN 1926 AND 2100),
    PRIMARY KEY (user_id, degree)
);
CREATE INDEX user_degrees_user_idx ON user_degrees (user_id);

CREATE TABLE user_credentials (
    user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    password_hash text NOT NULL CHECK (password_hash <> '')
);

CREATE TABLE occupations (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    slug slug_text NOT NULL UNIQUE,
    onet_code text UNIQUE,                 -- how the CSVs find the row
    source text NOT NULL CHECK (source IN ('onet', 'manual')),
    r smallint NOT NULL CHECK (r BETWEEN 0 AND 100),
    i smallint NOT NULL CHECK (i BETWEEN 0 AND 100),
    a smallint NOT NULL CHECK (a BETWEEN 0 AND 100),
    s smallint NOT NULL CHECK (s BETWEEN 0 AND 100),
    e smallint NOT NULL CHECK (e BETWEEN 0 AND 100),
    c smallint NOT NULL CHECK (c BETWEEN 0 AND 100)
);

CREATE TABLE occupation_translations (
    occupation_id uuid NOT NULL REFERENCES occupations(id) ON DELETE CASCADE,  -- the FK
    locale text NOT NULL REFERENCES locales(code),
    name text NOT NULL CHECK (btrim(name) <> ''),
    description text,
    PRIMARY KEY (occupation_id, locale)
);

CREATE TABLE quiz_results (
    id text PRIMARY KEY, -- random, unguessable, e.g. 12-byte URL-safe w/ no padding base64 16 chars
    user_id uuid REFERENCES users(id) ON DELETE SET NULL;
    r smallint NOT NULL CHECK (r BETWEEN 0 AND 100),
    i smallint NOT NULL CHECK (i BETWEEN 0 AND 100),
    a smallint NOT NULL CHECK (a BETWEEN 0 AND 100),
    s smallint NOT NULL CHECK (s BETWEEN 0 AND 100),
    e smallint NOT NULL CHECK (e BETWEEN 0 AND 100),
    c smallint NOT NULL CHECK (c BETWEEN 0 AND 100),
    holland_code text NOT NULL CHECK (holland_code ~ '^[RIASEC]{3}$' AND holland_code !~ '(.).*\1'),
    subjects text[] NOT NULL DEFAULT '{}',
    institution_type text NOT NULL CHECK (institution_type IN ('public','private','any')),
    language text NOT NULL CHECK (language IN ('bs','en','any')),
    budget integer NOT NULL CHECK (budget >= 0),
    quiz_version smallint NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz CHECK (expires_at IS NULL OR expires_at > created_at)
);

-- ---------------------------------------------------------------------------
-- Profiles, bookmarks and quiz
-- ---------------------------------------------------------------------------

CREATE TABLE university_bookmarks (
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    university_id uuid NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, university_id)
);
CREATE INDEX university_bookmarks_idx ON university_bookmarks (university_id);

CREATE TABLE faculty_bookmarks (
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    faculty_id uuid NOT NULL REFERENCES faculties(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, faculty_id)
);
CREATE INDEX faculty_bookmarks_idx ON faculty_bookmarks (faculty_id);

CREATE TABLE program_bookmarks (
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    program_id uuid NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, program_id)
);
CREATE INDEX program_bookmarks_idx ON program_bookmarks (program_id);

-- ---------------------------------------------------------------------------
-- Forums
-- A NULL author is shown as "Deleted user". updated_at also changes during
-- moderation, so do not use it alone to show an "edited" label.
-- ---------------------------------------------------------------------------

CREATE TABLE questions (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    university_id uuid NOT NULL REFERENCES universities(id),
    author_id uuid REFERENCES users(id) ON DELETE SET NULL,
    title text NOT NULL CHECK (char_length(btrim(title)) > 0 AND char_length(title) <= 100),
    body text NOT NULL CHECK (char_length(btrim(body)) > 0 AND char_length(body) <= 2000),
    status text NOT NULL DEFAULT 'visible' CHECK (status IN ('pending', 'rejected', 'visible', 'hidden')),
    reply_count integer NOT NULL DEFAULT 0 CHECK (reply_count >= 0),
    score integer NOT NULL DEFAULT 0,
    last_activity_at timestamptz NOT NULL DEFAULT now(),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    locked_at timestamptz,
    pinned_at timestamptz,
    accepted_reply_id uuid
);
CREATE INDEX questions_feed_idx ON questions (university_id, created_at DESC, id DESC)
    WHERE status = 'visible';
CREATE INDEX questions_author_idx ON questions (author_id, created_at DESC, id DESC);
CREATE INDEX questions_pinned_idx ON questions (university_id, pinned_at DESC)
    WHERE pinned_at IS NOT NULL AND status = 'visible';
CREATE INDEX questions_moderation_idx ON questions (status, created_at DESC, id DESC)
    WHERE status <> 'visible';
CREATE INDEX questions_active_idx ON questions (university_id, last_activity_at DESC, id DESC) WHERE status = 'visible';

CREATE TABLE replies (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    question_id uuid NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    parent_id uuid,
    depth smallint NOT NULL DEFAULT 0 CHECK (depth BETWEEN 0 AND 5),
    author_id uuid REFERENCES users(id) ON DELETE SET NULL,
    body text NOT NULL CHECK (char_length(btrim(body)) > 0 AND char_length(body) <= 2000),
    status text NOT NULL DEFAULT 'visible' CHECK (status IN ('pending', 'rejected', 'visible', 'hidden')),
    score integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT replies_question_id_id_key UNIQUE (question_id, id),
    CONSTRAINT replies_parent_fk
        FOREIGN KEY (question_id, parent_id) REFERENCES replies (question_id, id) ON DELETE CASCADE,
    CHECK ((parent_id IS NULL) = (depth = 0))
);
CREATE INDEX replies_question_idx ON replies (question_id, created_at, id);
CREATE INDEX replies_author_idx ON replies (author_id, created_at DESC, id DESC);
CREATE INDEX replies_parent_idx ON replies (parent_id) WHERE parent_id IS NOT NULL;
CREATE INDEX replies_moderation_idx ON replies (status, created_at DESC, id DESC)
    WHERE status <> 'visible';
---
ALTER TABLE questions ADD CONSTRAINT questions_accepted_reply_fk
    FOREIGN KEY (id, accepted_reply_id) REFERENCES replies (question_id, id)
        ON DELETE SET NULL (accepted_reply_id);
---
CREATE TABLE question_votes (
    question_id uuid NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vote_value smallint NOT NULL CHECK (vote_value IN (1, -1)),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (question_id, user_id)
);
CREATE INDEX question_votes_user_idx ON question_votes (user_id);

CREATE TABLE reply_votes (
    reply_id uuid NOT NULL REFERENCES replies(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vote_value smallint NOT NULL CHECK (vote_value IN (1, -1)),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (reply_id, user_id)
);
CREATE INDEX reply_votes_user_idx ON reply_votes (user_id);

CREATE TABLE moderation_actions (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    question_id uuid REFERENCES questions(id) ON DELETE CASCADE,
    reply_id uuid REFERENCES replies(id) ON DELETE CASCADE,
    moderator_id uuid REFERENCES users(id) ON DELETE SET NULL,
    action text NOT NULL CHECK (action IN ('hide', 'unhide', 'lock', 'unlock', 'pin', 'unpin', 'delete', 'approve', 'reject')),
    reason text CHECK (char_length(reason) <= 1000),
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT moderation_actions_target_check CHECK (num_nonnulls(question_id, reply_id) = 1)
);
CREATE INDEX moderation_actions_question_idx ON moderation_actions (question_id, created_at DESC)
    WHERE question_id IS NOT NULL;
CREATE INDEX moderation_actions_reply_idx ON moderation_actions (reply_id, created_at DESC)
    WHERE reply_id IS NOT NULL;
CREATE INDEX moderation_actions_moderator_idx ON moderation_actions (moderator_id)
    WHERE moderator_id IS NOT NULL;

CREATE TABLE post_reports (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    question_id uuid REFERENCES questions(id) ON DELETE CASCADE,
    reply_id uuid REFERENCES replies(id) ON DELETE CASCADE,
    reporter_id uuid REFERENCES users(id) ON DELETE SET NULL,
    reason text NOT NULL CHECK (reason IN ('spam', 'harassment', 'misinformation', 'personal_data', 'other')),
    details text CHECK (char_length(details) <= 1000),
    status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
    resolved_by uuid REFERENCES users(id) ON DELETE SET NULL,
    resolved_at timestamptz,
    resolution_note text CHECK (char_length(resolution_note) <= 1000),
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (num_nonnulls(question_id, reply_id) = 1),
    CHECK ((status = 'open') = (resolved_at IS NULL)),
    CHECK (resolved_by IS NULL OR resolved_at IS NOT NULL),
    UNIQUE (question_id, reporter_id),
    UNIQUE (reply_id, reporter_id)
);
CREATE INDEX post_reports_open_idx ON post_reports (created_at, id) WHERE status = 'open';
CREATE INDEX post_reports_reporter_idx ON post_reports (reporter_id) WHERE reporter_id IS NOT NULL;
CREATE INDEX post_reports_resolver_idx ON post_reports (resolved_by) WHERE resolved_by IS NOT NULL;

-- ---------------------------------------------------------------------------
-- Survey and administration
-- ---------------------------------------------------------------------------

CREATE TABLE survey_responses (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    survey_author text CHECK (char_length(survey_author) <= 32),
    rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
    survey_comment text NOT NULL CHECK ( char_length(survey_comment) <= 2000 ),
    submitted_on timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX survey_responses_submitted_idx ON survey_responses (submitted_on DESC, id DESC);

-- Admin change history, written by Fastify in the same transaction as the change.
-- Never store passwords, tokens or unnecessary personal data in changes.
CREATE TABLE audit_log (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    -- who
    actor_id uuid REFERENCES users(id) ON DELETE SET NULL,
    actor_type text NOT NULL DEFAULT 'user' CHECK (actor_type IN ('user', 'admin', 'moderator', 'system', 'api')),
    actor_role text,                       -- role snapshot at the time (roles can change later)
    -- what
    action text NOT NULL CHECK (btrim(action) <> ''),          -- e.g. 'question.hide'
    entity_type text NOT NULL CHECK (btrim(entity_type) <> ''),
    entity_id uuid NOT NULL,               -- no FK: history outlives its target
    university_id uuid REFERENCES universities(id) ON DELETE SET NULL,  -- for per-university views
    parent_entity_type text,               -- e.g. a reply's question, for context
    parent_entity_id uuid,
    -- details
    changes jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(changes) = 'object'),  -- {"status": {"old": "visible", "new": "hidden"}}
    reason text CHECK (char_length(reason) <= 1000),
    metadata jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(metadata) = 'object'), -- anything extra, no schema change needed
    -- where / how
    request_id text,                       -- Fastify request id, to correlate with app logs
    ip inet,
    user_agent text CHECK (char_length(user_agent) <= 512),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_created_idx    ON audit_log (created_at DESC, id DESC);
CREATE INDEX audit_log_entity_idx     ON audit_log (entity_type, entity_id, created_at DESC);
CREATE INDEX audit_log_actor_idx      ON audit_log (actor_id, created_at DESC) WHERE actor_id IS NOT NULL;
CREATE INDEX audit_log_university_idx ON audit_log (university_id, created_at DESC) WHERE university_id IS NOT NULL;
CREATE INDEX audit_log_action_idx     ON audit_log (action, created_at DESC);

CREATE TABLE login_events (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    user_id uuid REFERENCES users(id) ON DELETE SET NULL,
    attempted_identifier text CHECK (char_length(attempted_identifier) <= 254),
    event_type text NOT NULL CHECK (event_type IN (
                                                 'login_success', 'login_failure', 'logout',
                                                 'password_change', 'password_reset_request', 'password_reset_complete',
                                                 'email_change', 'session_revoked', 'account_locked'
      )),
    failure_reason text CHECK (failure_reason IN (
                                                'unknown_user', 'bad_password', 'account_disabled', 'account_locked',
                                                'unverified_email', 'rate_limited', 'other'
      )),
    CHECK ((event_type = 'login_failure') = (failure_reason IS NOT NULL)),
    ip inet,
    user_agent text CHECK (char_length(user_agent) <= 512),
    browser text,
    os text,
    device_type text CHECK (device_type IN ('desktop', 'mobile', 'tablet', 'bot', 'other')),
    country_code char(2),                  -- optional GeoIP lookup, coarse on purpose
    city text,
    session_id_hash text,                  -- SHA-256 of the session id, never the raw id
    is_new_device boolean NOT NULL DEFAULT false,
    notified_at timestamptz,
    request_id text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX login_events_user_idx    ON login_events (user_id, created_at DESC) WHERE user_id IS NOT NULL;
CREATE INDEX login_events_ip_idx      ON login_events (ip, created_at DESC);
CREATE INDEX login_events_failed_idx  ON login_events (attempted_identifier, created_at DESC)
    WHERE event_type = 'login_failure';
CREATE INDEX login_events_created_idx ON login_events (created_at DESC);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------

CREATE TRIGGER universities_set_updated_at BEFORE UPDATE ON universities
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER faculties_set_updated_at BEFORE UPDATE ON faculties
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER programs_set_updated_at BEFORE UPDATE ON programs
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER users_set_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER questions_updated_at BEFORE UPDATE ON questions
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER replies_updated_at BEFORE UPDATE ON replies
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----
CREATE TRIGGER replies_sync_question_trg
    AFTER INSERT OR DELETE OR UPDATE OF status, question_id ON replies
        FOR EACH ROW EXECUTE FUNCTION replies_sync_question();
CREATE TRIGGER question_votes_sync_score_trg
    AFTER INSERT OR DELETE OR UPDATE OF vote_value ON question_votes
        FOR EACH ROW EXECUTE FUNCTION question_votes_sync_score();
CREATE TRIGGER reply_votes_sync_score_trg
    AFTER INSERT OR DELETE OR UPDATE OF vote_value ON reply_votes
        FOR EACH ROW EXECUTE FUNCTION reply_votes_sync_score();

COMMIT;
