-- REFERENCE ONLY: not in the Prisma migration chain; do not apply during deployment.
-- The app currently stores access/refresh credentials in Redis, not this table.
-- Sessions now live in Redis (see redis-schema.md). Remove the Postgres table.
DROP TABLE IF EXISTS sessions;

-- Send 32 random bytes to the user; store only their SHA-256 hash here.
CREATE TABLE auth_tokens (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose text NOT NULL CHECK (purpose IN ('email_verification', 'password_reset')),
    -- Address the token was issued for. Required for email_verification so a link
    -- for an old address can't verify a newer one.
    email text,
    token_hash bytea NOT NULL UNIQUE CHECK (octet_length(token_hash) = 32),
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL CHECK (expires_at > created_at),
    used boolean NOT NULL DEFAULT false,
    CHECK (purpose <> 'email_verification' OR email IS NOT NULL)
);

-- Only unused tokens need to be found by (user, purpose).
CREATE INDEX auth_tokens_user_idx ON auth_tokens (user_id, purpose) WHERE NOT used;
CREATE INDEX auth_tokens_expires_idx ON auth_tokens (expires_at);

-- Issue a token: invalidates older unused tokens of the same purpose, so only
-- the latest link works. Returns the new row id.
CREATE OR REPLACE FUNCTION issue_auth_token(
    p_user_id uuid,
    p_purpose text,
    p_email text,
    p_token_hash bytea,
    p_ttl interval
) RETURNS uuid
LANGUAGE plpgsql AS $$
DECLARE
    new_id uuid;
BEGIN
    UPDATE auth_tokens
       SET used = true
     WHERE user_id = p_user_id
       AND purpose = p_purpose
       AND NOT used;

    INSERT INTO auth_tokens (user_id, purpose, email, token_hash, expires_at)
    VALUES (p_user_id, p_purpose, p_email, p_token_hash, now() + p_ttl)
    RETURNING id INTO new_id;

    RETURN new_id;
END;
$$;

-- Consume a token atomically. Returns zero rows if the token is unknown,
-- already used, expired, or issued for a different purpose.
CREATE OR REPLACE FUNCTION consume_auth_token(
    p_token_hash bytea,
    p_purpose text
) RETURNS TABLE (user_id uuid, email text)
LANGUAGE sql AS $$
    UPDATE auth_tokens t
       SET used = true
     WHERE t.token_hash = p_token_hash
       AND t.purpose = p_purpose
       AND NOT t.used
       AND t.expires_at > now()
    RETURNING t.user_id, t.email;
$$;

-- Run periodically (cron, pg_cron, or an app-level job).
-- Keeps expired rows for a day for debugging, then removes them.
-- DELETE FROM auth_tokens WHERE expires_at < now() - interval '1 day';
