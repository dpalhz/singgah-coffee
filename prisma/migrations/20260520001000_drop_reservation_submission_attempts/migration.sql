-- DropIndex
DROP INDEX IF EXISTS "reservation_submission_attempts_ip_hash_created_at_idx";

-- DropIndex
DROP INDEX IF EXISTS "reservation_submission_attempts_phone_hash_created_at_idx";

-- DropTable
DROP TABLE IF EXISTS "reservation_submission_attempts";
