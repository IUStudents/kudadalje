ALTER TABLE "users"
ADD COLUMN "is_deactivated" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "deactivated_date" TIMESTAMP(3);
