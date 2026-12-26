BEGIN;

CREATE TABLE forum_cache_purge_outbox (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    target_kind text NOT NULL CHECK (target_kind IN ('university_questions', 'question_replies')),
    target_key text NOT NULL CHECK (char_length(btrim(target_key)) > 0 AND char_length(target_key) <= 120),
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'succeeded', 'failed')),
    attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    next_attempt_at timestamptz NOT NULL DEFAULT now(),
    leased_until timestamptz,
    lease_owner text,
    last_http_status smallint,
    last_error_code text,
    completed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX forum_cache_purge_outbox_due_idx
    ON forum_cache_purge_outbox (next_attempt_at, created_at, id)
    WHERE status = 'pending';

CREATE INDEX forum_cache_purge_outbox_lease_idx
    ON forum_cache_purge_outbox (leased_until, id)
    WHERE status = 'processing';

CREATE INDEX forum_cache_purge_outbox_failed_idx
    ON forum_cache_purge_outbox (updated_at DESC, id DESC)
    WHERE status = 'failed';

COMMIT;
