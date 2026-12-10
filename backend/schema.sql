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
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE DOMAIN slug_text AS text
    CHECK (VALUE ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(VALUE) <= 120);

-- COALESCE is required: a missing key gives NULL, which a CHECK would accept.
CREATE DOMAIN bilingual_content AS jsonb
    CHECK (VALUE IS NULL OR COALESCE(
        jsonb_typeof(VALUE -> 'bs') = 'object'
        AND jsonb_typeof(VALUE -> 'en') = 'object', false));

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
    deleted boolean NOT NULL DEFAULT false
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

CREATE TABLE faculties (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    university_code text NOT NULL REFERENCES universities(code) ON UPDATE CASCADE,
    slug slug_text NOT NULL,
    status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    place_id text DEFAULT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    deleted boolean NOT NULL DEFAULT false,
    UNIQUE (university_code, id),
    UNIQUE (university_code, name),
    UNIQUE (university_code, slug)
);

CREATE TABLE faculty_translations (
    faculty_id uuid NOT NULL REFERENCES faculties(id) ON DELETE CASCADE,
    locale text NOT NULL REFERENCES locales(code),
    name text NOT NULL CHECK (btrim(name) <> ''),
    name_search text GENERATED ALWAYS AS (norm_text(name)) STORED,
    PRIMARY KEY (faculty_id, locale)
);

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
    UNIQUE (faculty_id, name),
    UNIQUE (faculty_id, name_bs),
    UNIQUE (faculty_id, id)
);
CREATE INDEX programs_name_search_trgm ON programs USING gin (name_search gin_trgm_ops);
CREATE INDEX programs_content_tsv_idx  ON programs USING gin (content_tsv);
CREATE INDEX programs_listing_idx      ON programs (level, faculty_id)
    WHERE status = 'published' AND NOT deleted;

CREATE TABLE program_translations (
    program_id uuid NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
    locale text NOT NULL REFERENCES locales(code),
    name text NOT NULL CHECK (btrim(name) <> ''),
    content text NOT NULL CHECK (btrim(content) <> '' AND char_length(content) <= 1000),
    name_search text GENERATED ALWAYS AS (norm_text(name)) STORED,
    content_tsv tsvector GENERATED ALWAYS AS (to_tsvector('simple', norm_text(content))) STORED,
    PRIMARY KEY (program_id, locale)
);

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

CREATE INDEX university_translations_name_trgm ON university_translations USING gin (name_search gin_trgm_ops);
CREATE INDEX faculty_translations_name_trgm    ON faculty_translations    USING gin (name_search gin_trgm_ops);
CREATE INDEX program_translations_name_trgm    ON program_translations    USING gin (name_search gin_trgm_ops);
CREATE INDEX program_translations_tsv          ON program_translations    USING gin (content_tsv);

CREATE TABLE users (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    username text NOT NULL CONSTRAINT users_username_check CHECK (username ~ '^[A-Za-z0-9_]{3,30}$'),
    locale text NOT NULL DEFAULT 'bs' REFERENCES locales(code),

    email text NOT NULL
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

    university_code text REFERENCES universities(code) ON UPDATE CASCADE,
    faculty_id uuid REFERENCES faculties(id),
    program_id uuid REFERENCES programs(id),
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
            CHECK (professional_title IN ('primarius')),

    status text NOT NULL DEFAULT 'pending'
        CONSTRAINT users_status_check
            CHECK (status IN ('pending', 'active', 'suspended', 'deactivated')),
    last_login_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT users_eif_fields_check
        CHECK (role = 'eif' OR num_nonnulls(job, employer) = 0),
    CONSTRAINT users_faculty_fkey
        FOREIGN KEY (university_code, faculty_id)
        REFERENCES faculties (university_code, id) ON UPDATE CASCADE,
    CONSTRAINT users_program_fkey
        FOREIGN KEY (faculty_id, program_id)
        REFERENCES programs (faculty_id, id),
    CONSTRAINT users_study_check CHECK (
        (faculty_id IS NULL OR university_code IS NOT NULL) AND
        (program_id IS NULL OR faculty_id IS NOT NULL)
    CONSTRAINT users_teaching_title_check
    CHECK (
        name_prefix IS NULL
        OR name_prefix NOT IN ('prof', 'assoc_prof', 'asst_prof', 'sr_ta', 'ta')
        OR role IN ('eif', 'moderator', 'admin')
    )
);
CREATE UNIQUE INDEX users_username_idx ON users (username);
CREATE INDEX users_faculty_idx ON users (faculty_id) WHERE faculty_id IS NOT NULL;
CREATE INDEX users_program_idx ON users (program_id) WHERE program_id IS NOT NULL;
CREATE INDEX users_university_code_idx ON users (university_code);

CREATE TABLE user_degrees (
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    degree text NOT NULL CONSTRAINT user_degrees_degree_check CHECK (degree IN (
        'bachelor', 'master', 'master_of_science', 'specialist',
        'doctor_of_medicine', 'doctor_of_dental_medicine', 'doctorate')),
    awarded_year smallint CONSTRAINT user_degrees_year_check CHECK (awarded_year BETWEEN 1926 AND 2100),
    PRIMARY KEY (user_id, degree)
);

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
    locale text NOT NULL CHECK (locale ~ '^[a-z]{2}$'),
    name text NOT NULL CHECK (btrim(name) <> ''),
    description text,
    PRIMARY KEY (occupation_id, locale)
);

CREATE TABLE quiz_results (
    id text PRIMARY KEY,                       -- random, unguessable, e.g. 16 chars
    r smallint NOT NULL CHECK (r BETWEEN 0 AND 100),
    i smallint NOT NULL CHECK (i BETWEEN 0 AND 100),
    a smallint NOT NULL CHECK (a BETWEEN 0 AND 100),
    s smallint NOT NULL CHECK (s BETWEEN 0 AND 100),
    e smallint NOT NULL CHECK (e BETWEEN 0 AND 100),
    c smallint NOT NULL CHECK (c BETWEEN 0 AND 100),
    holland_code text NOT NULL CHECK (holland_code ~ '^[RIASEC]{3}$'),
    subjects text[] NOT NULL DEFAULT '{}',
    institution_type text NOT NULL CHECK (institution_type IN ('public','private','any')),
    language text NOT NULL CHECK (language IN ('bs','en','any')),
    budget integer NOT NULL CHECK (budget >= 0),
    quiz_version smallint NOT NULL,            -- which question set and scoring produced it
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz                      -- optional cleanup
);
----------------------------------
-- This will be store in Redis ---
CREATE TABLE sessions (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL CHECK (expires_at > created_at),
    revoked boolean NOT NULL DEFAULT false
);
CREATE INDEX sessions_expires_idx ON sessions (expires_at);

-- Send 32 random bytes to the user; store only their SHA-256 hash here.
CREATE TABLE auth_tokens (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose text NOT NULL CHECK (purpose IN ('email_verification', 'password_reset')),
    token_hash bytea NOT NULL UNIQUE CHECK (octet_length(token_hash) = 32),
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL CHECK (expires_at > created_at),
    used boolean NOT NULL DEFAULT false
);
CREATE INDEX auth_tokens_user_idx ON auth_tokens (user_id, purpose);
CREATE INDEX auth_tokens_expires_idx ON auth_tokens (expires_at);

--- UNSURE ---
CREATE TABLE fields (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    slug slug_text NOT NULL UNIQUE,
    name_bs text NOT NULL CHECK (btrim(name_bs) <> ''),
    name_en text NOT NULL CHECK (btrim(name_en) <> ''),
    is_popular boolean NOT NULL DEFAULT false
);

CREATE TABLE program_quiz_subjects (
    program_id uuid NOT NULL REFERENCES programs ON DELETE CASCADE,
    subject_id uuid NOT NULL REFERENCES subjects,
    weight smallint NOT NULL CHECK (weight BETWEEN -10 AND 10),
    PRIMARY KEY (program_id, subject_id)
);
CREATE INDEX program_quiz_subjects_subject_idx ON program_quiz_subjects (subject_id);

CREATE TABLE sources (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    url text NOT NULL UNIQUE CHECK (url ~ '^https?://'),
    title text NOT NULL CHECK (btrim(title) <> '')
);

-- checked_at: when this source was last checked for this program.
CREATE TABLE program_sources (
    program_id uuid NOT NULL REFERENCES programs ON DELETE CASCADE,
    source_id uuid NOT NULL REFERENCES sources,
    checked_at date NOT NULL,
    PRIMARY KEY (program_id, source_id)
);
CREATE INDEX program_sources_source_idx ON program_sources (source_id);

-- ---------------------------------------------------------------------------
-- Profiles, bookmarks and quiz
-- ---------------------------------------------------------------------------
CREATE TABLE bookmarks (
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    university_id uuid NOT NULL REFERENCES universities(id) ON DELETE DELETE,
    faculty_id uuid NOT NULL REFERENCES faculties(id) ON DELETE DELETE,
    program_id uuid NOT NULL REFERENCES programs(id) ON DELETE DELETE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, university_id, faculty_id, program_id)
);
CREATE INDEX bookmarks_program_idx ON bookmarks (program_id);

-- Saved on request for signed-in users; all saves are kept. Questions and
-- scoring live in versioned content files. Guest attempts are not stored.
CREATE TABLE quiz_results (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
    quiz_version text NOT NULL CHECK (btrim(quiz_version) <> ''),
    answers jsonb NOT NULL CHECK (jsonb_typeof(answers) = 'object'),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX quiz_results_user_idx ON quiz_results (user_id, created_at DESC, id DESC);

CREATE TABLE quiz_matches (
    result_id uuid NOT NULL REFERENCES quiz_results ON DELETE CASCADE,
    rank integer NOT NULL CHECK (rank > 0),
    program_id uuid NOT NULL REFERENCES programs,
    score numeric(8,2) NOT NULL,
    reason_keys text[] NOT NULL CHECK (cardinality(reason_keys) > 0),
    PRIMARY KEY (result_id, rank),
    UNIQUE (result_id, program_id)
);
CREATE INDEX quiz_matches_program_idx ON quiz_matches (program_id);

-- ---------------------------------------------------------------------------
-- Forums
-- A NULL author is shown as "Deleted user". updated_at also changes during
-- moderation, so do not use it alone to show an "edited" label.
-- ---------------------------------------------------------------------------

CREATE TABLE questions (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    university_id uuid NOT NULL REFERENCES universities,
    program_id uuid, -- optional, must belong to the same university
    author_id uuid REFERENCES users ON DELETE SET NULL,
    title text NOT NULL CHECK (char_length(btrim(title)) > 0 AND char_length(title) <= 200),
    body text NOT NULL CHECK (char_length(btrim(body)) > 0 AND char_length(body) <= 10000),
    status text NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'hidden')),
    moderated_by uuid REFERENCES users ON DELETE SET NULL,
    moderated_at timestamptz,
    moderation_reason text CHECK (char_length(moderation_reason) <= 1000),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (university_id, program_id) REFERENCES programs (university_id, id),
    CHECK (status = 'visible' OR moderated_at IS NOT NULL)
);
CREATE INDEX questions_university_idx ON questions (university_id, created_at DESC, id DESC);
CREATE INDEX questions_program_idx ON questions (university_id, program_id) WHERE program_id IS NOT NULL;
CREATE INDEX questions_author_idx ON questions (author_id);
CREATE INDEX questions_moderator_idx ON questions (moderated_by) WHERE moderated_by IS NOT NULL;

-- Server rule: high school students may reply only in their own thread;
-- university students, alumni and EIF may reply in every university forum.
CREATE TABLE replies (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    question_id uuid NOT NULL REFERENCES questions ON DELETE CASCADE,
    author_id uuid REFERENCES users ON DELETE SET NULL,
    body text NOT NULL CHECK (char_length(btrim(body)) > 0 AND char_length(body) <= 10000),
    status text NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'hidden')),
    moderated_by uuid REFERENCES users ON DELETE SET NULL,
    moderated_at timestamptz,
    moderation_reason text CHECK (char_length(moderation_reason) <= 1000),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK (status = 'visible' OR moderated_at IS NOT NULL)
);
CREATE INDEX replies_question_idx ON replies (question_id, created_at, id);
CREATE INDEX replies_author_idx ON replies (author_id);
CREATE INDEX replies_moderator_idx ON replies (moderated_by) WHERE moderated_by IS NOT NULL;

-- Exactly one target per report; one report per user and target.
CREATE TABLE post_reports (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    question_id uuid REFERENCES questions ON DELETE CASCADE,
    reply_id uuid REFERENCES replies ON DELETE CASCADE,
    reporter_id uuid REFERENCES users ON DELETE SET NULL,
    reason text NOT NULL CHECK (reason IN ('spam', 'harassment', 'misinformation', 'personal_data', 'other')),
    details text CHECK (char_length(details) <= 1000),
    status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
    resolved_by uuid REFERENCES users ON DELETE SET NULL,
    resolved_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (num_nonnulls(question_id, reply_id) = 1),
    CHECK ((status = 'open') = (resolved_at IS NULL)),
    UNIQUE (question_id, reporter_id),
    UNIQUE (reply_id, reporter_id)
);
CREATE INDEX post_reports_open_idx ON post_reports (created_at, id) WHERE status = 'open';
CREATE INDEX post_reports_reporter_idx ON post_reports (reporter_id);
CREATE INDEX post_reports_resolver_idx ON post_reports (resolved_by) WHERE resolved_by IS NOT NULL;

-- ---------------------------------------------------------------------------
-- Survey and administration
-- ---------------------------------------------------------------------------

-- Anonymous: no account link, random UUIDv4, and a date instead of a time.
CREATE TABLE survey_responses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    ease_rating smallint NOT NULL CHECK (ease_rating BETWEEN 1 AND 5),
    usefulness_rating smallint NOT NULL CHECK (usefulness_rating BETWEEN 1 AND 5),
    liked text CHECK (char_length(liked) <= 2000),
    disliked text CHECK (char_length(disliked) <= 2000),
    submitted_on date NOT NULL DEFAULT CURRENT_DATE
);
CREATE INDEX survey_responses_submitted_idx ON survey_responses (submitted_on);

-- Admin change history, written by Fastify in the same transaction as the change.
-- Never store passwords, tokens or unnecessary personal data in changes.
CREATE TABLE audit_log (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    actor_id uuid REFERENCES users ON DELETE SET NULL,
    action text NOT NULL CHECK (btrim(action) <> ''),
    entity_type text NOT NULL CHECK (btrim(entity_type) <> ''),
    entity_id uuid NOT NULL, -- no foreign key: history outlives its target
    changes jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(changes) = 'object'),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_entity_idx ON audit_log (entity_type, entity_id, created_at DESC);
CREATE INDEX audit_log_actor_idx ON audit_log (actor_id);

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

CREATE TRIGGER program_tuitions_updated_at BEFORE UPDATE ON program_tuitions
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER program_quotas_updated_at BEFORE UPDATE ON program_quotas
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER program_admissions_updated_at BEFORE UPDATE ON program_admissions
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER questions_updated_at BEFORE UPDATE ON questions
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER replies_updated_at BEFORE UPDATE ON replies
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

COMMIT;
