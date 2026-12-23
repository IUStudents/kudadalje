DO $$ BEGIN
CREATE TYPE "user_profile_visibility" AS ENUM ('public', 'members');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "users"
    ADD COLUMN IF NOT EXISTS "profile_visibility" "user_profile_visibility" NOT NULL DEFAULT 'public',
    ADD COLUMN IF NOT EXISTS "time_zone" VARCHAR(64);

CREATE TABLE IF NOT EXISTS "user_profile_link_services" (
                                                            "key" VARCHAR(64) PRIMARY KEY,
    "name" VARCHAR(100) NOT NULL,
    "logo_url" VARCHAR(512),
    "sort_order" SMALLINT NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true
    );

CREATE TABLE IF NOT EXISTS "user_profile_links" (
                                                    "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "position" SMALLINT NOT NULL,
    "service_key" VARCHAR(64) NOT NULL REFERENCES "user_profile_link_services"("key") ON DELETE RESTRICT ON UPDATE CASCADE,
    "href" VARCHAR(512) NOT NULL,
    PRIMARY KEY ("user_id", "position")
    );

CREATE INDEX IF NOT EXISTS "user_profile_links_service_idx" ON "user_profile_links"("service_key");

CREATE TABLE IF NOT EXISTS "user_notification_settings" (
                                                            "user_id" UUID PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "logins" BOOLEAN NOT NULL DEFAULT true,
    "updates" BOOLEAN NOT NULL DEFAULT true,
    "marketing" BOOLEAN NOT NULL DEFAULT false,
    "mentions" BOOLEAN NOT NULL DEFAULT true,
    "universities" BOOLEAN NOT NULL DEFAULT true,
    "quiet" BOOLEAN NOT NULL DEFAULT false,
    "from" VARCHAR(5) NOT NULL DEFAULT '22:00',
    "until" VARCHAR(5) NOT NULL DEFAULT '08:00'
    );