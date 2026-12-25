BEGIN;
ALTER TABLE questions
    ADD COLUMN edited_at timestamptz,
    ADD COLUMN deleted_at timestamptz,
    ADD COLUMN revision integer NOT NULL DEFAULT 1 CHECK (revision > 0),
    DROP CONSTRAINT questions_title_check,
    DROP CONSTRAINT questions_body_check,
    ADD CONSTRAINT questions_title_check CHECK (
        (deleted_at IS NULL AND char_length(btrim(title)) > 0 AND char_length(title) <= 150)
        OR (deleted_at IS NOT NULL AND title = '' AND body = '' AND author_id IS NULL AND locked_at IS NOT NULL)
    ),
    ADD CONSTRAINT questions_body_check CHECK (char_length(body) <= 3000);
COMMIT;
