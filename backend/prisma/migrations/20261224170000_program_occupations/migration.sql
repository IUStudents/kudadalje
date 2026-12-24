-- Links each occupation to the study programs that can lead to it.
CREATE TABLE "program_occupations" (
    "occupation_id" UUID NOT NULL,
    "program_id" UUID NOT NULL,
    CONSTRAINT "program_occupations_pkey" PRIMARY KEY ("occupation_id", "program_id"),
    CONSTRAINT "program_occupations_occupation_id_fkey"
        FOREIGN KEY ("occupation_id") REFERENCES "occupations"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
    CONSTRAINT "program_occupations_program_id_fkey"
        FOREIGN KEY ("program_id") REFERENCES "programs"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);

-- The primary key covers lookups by occupation.
CREATE INDEX "program_occupations_program_id_idx"
    ON "program_occupations"("program_id");
