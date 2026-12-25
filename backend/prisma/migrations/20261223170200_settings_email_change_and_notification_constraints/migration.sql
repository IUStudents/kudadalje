ALTER TABLE "users"
    ADD COLUMN "pending_email" TEXT;

ALTER TABLE "users"
    ADD CONSTRAINT "users_pending_email_check"
    CHECK (
        "pending_email" IS NULL
        OR (
            "pending_email" = btrim("pending_email")
            AND "pending_email" = lower("pending_email")
            AND char_length("pending_email") BETWEEN 3 AND 254
        )
    );

CREATE UNIQUE INDEX "users_pending_email_key"
    ON "users"("pending_email");

CREATE TABLE "email_change_tokens" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "user_id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "consumed_at" TIMESTAMP(3),
    "invalidated_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "email_change_tokens_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "email_change_tokens_email_check"
        CHECK (
            "email" = btrim("email")
            AND "email" = lower("email")
            AND char_length("email") BETWEEN 3 AND 254
        ),
    CONSTRAINT "email_change_tokens_user_id_fkey"
        FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "email_change_tokens_token_hash_key"
    ON "email_change_tokens"("token_hash");
CREATE INDEX "email_change_tokens_user_created_idx"
    ON "email_change_tokens"("user_id", "created_at");
CREATE INDEX "email_change_tokens_expires_idx"
    ON "email_change_tokens"("expires_at");

ALTER TABLE "user_notification_settings"
    ADD CONSTRAINT "user_notification_settings_from_time_check"
    CHECK ("from" ~ '^(?:[01][0-9]|2[0-3]):[0-5][0-9]$'),
    ADD CONSTRAINT "user_notification_settings_until_time_check"
    CHECK ("until" ~ '^(?:[01][0-9]|2[0-3]):[0-5][0-9]$');

