-- Non-timestamp triggers that Prisma cannot express.
-- These run as part of prisma/migrations/20261211_init/migration.sql-DONT-USE.
-- Full function bodies are in the migration; this file is a review copy.

-- replies_sync_question: keeps questions.reply_count and last_activity_at in sync
-- with visible replies. replies.question_id is immutable.
CREATE TRIGGER replies_sync_question_trg
    AFTER INSERT OR DELETE OR UPDATE OF status, question_id ON replies
        FOR EACH ROW EXECUTE FUNCTION replies_sync_question();

-- question_votes_sync_score: keeps questions.score in sync with question_votes.vote_value.
CREATE TRIGGER question_votes_sync_score_trg
    AFTER INSERT OR DELETE OR UPDATE OF vote_value ON question_votes
        FOR EACH ROW EXECUTE FUNCTION question_votes_sync_score();

-- reply_votes_sync_score: keeps replies.score in sync with reply_votes.vote_value.
CREATE TRIGGER reply_votes_sync_score_trg
    AFTER INSERT OR DELETE OR UPDATE OF vote_value ON reply_votes
        FOR EACH ROW EXECUTE FUNCTION reply_votes_sync_score();

-- REMOVED from schema.sql-DONT-USE: set_updated_at() and its six triggers
-- (universities/faculties/programs/users/questions/replies). Prisma's @updatedAt
-- covers these client-side; all writes must go through Prisma.