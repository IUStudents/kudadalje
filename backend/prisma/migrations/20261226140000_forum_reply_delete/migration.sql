BEGIN;

ALTER TABLE replies
    ADD COLUMN deleted_at timestamptz,
    DROP CONSTRAINT replies_body_check,
    ADD CONSTRAINT replies_body_check CHECK (
        (deleted_at IS NULL AND char_length(btrim(body)) > 0 AND char_length(body) <= 2000)
        OR (deleted_at IS NOT NULL AND body = '' AND author_id IS NULL AND status = 'hidden')
    );

COMMIT;
