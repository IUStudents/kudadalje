-- Add the table already modeled by Prisma's ProgramOffering model.
CREATE TABLE "program_offerings" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "program_id" UUID NOT NULL,
    "academic_year_start" SMALLINT NOT NULL,
    "study_mode" TEXT NOT NULL,
    "funding_type" TEXT NOT NULL,
    "quota" INTEGER,
    "annual_tuition_domestic_bam" DECIMAL(10,2),
    "annual_tuition_foreign_bam" DECIMAL(10,2),
    "updated_by" UUID,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "program_offerings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "program_offerings_program_id_fkey"
        FOREIGN KEY ("program_id") REFERENCES "programs"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "program_offerings_updated_by_fkey"
        FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "program_offerings_program_id_academic_year_start_study_mode_funding_type_key"
    ON "program_offerings"("program_id", "academic_year_start", "study_mode", "funding_type");

-- Keep the database's login audit constraints compatible with the auth service.
ALTER TABLE "login_events" DROP CONSTRAINT "login_events_event_type_check";
ALTER TABLE "login_events" ADD CONSTRAINT "login_events_event_type_check"
    CHECK ("event_type" IN (
        'login_success', 'login_failure', 'register', 'logout',
        'password_change', 'password_reset_request', 'password_reset_complete',
        'email_change', 'session_revoked', 'account_locked'
    ));
ALTER TABLE "login_events" DROP CONSTRAINT "login_events_failure_reason_check";
ALTER TABLE "login_events" ADD CONSTRAINT "login_events_failure_reason_check"
    CHECK ("failure_reason" IS NULL OR "failure_reason" IN (
        'unknown_user', 'bad_password', 'account_disabled', 'account_locked',
        'unverified_email', 'rate_limited', 'pending_account', 'suspended_account',
        'deactivated_expired', 'other'
    ));
