-- Generated columns that Prisma cannot express (declared as Unsupported/String
-- columns in schema.prisma so the column is known, created here by raw SQL).
-- These run as part of prisma/migrations/20261211_init/migration.sql-DONT-USE.
--
-- university_translations.name_search
CREATE INDEX university_translations_name_trgm ON university_translations USING gin (name_search gin_trgm_ops);

-- faculty_translations.name_search
CREATE INDEX faculty_translations_name_trgm ON faculty_translations USING gin (name_search gin_trgm_ops);

-- program_translations.name_search + content_tsv
CREATE INDEX programs_name_search_trgm ON program_translations USING gin (name_search gin_trgm_ops);
CREATE INDEX programs_content_tsv_idx ON program_translations USING gin (content_tsv);

-- programs.content_tsv (as in schema.sql-DONT-USE: derived from program text).
-- NOTE: schema.sql-DONT-USE declared this on programs using name/name_bs/content/content_bs
-- columns that do not exist on programs; the equivalent lives in program_translations.
-- Review needed if program-level tsv search is required: add the text columns to
-- programs or join program_translations in $queryRaw.