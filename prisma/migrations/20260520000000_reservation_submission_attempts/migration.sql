-- CreateTable
CREATE TABLE "reservation_submission_attempts" (
    "id" TEXT NOT NULL,
    "ip_hash" TEXT,
    "phone_hash" TEXT,
    "user_agent_hash" TEXT,
    "outcome" TEXT NOT NULL,
    "reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reservation_submission_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "reservation_submission_attempts_ip_hash_created_at_idx"
ON "reservation_submission_attempts"("ip_hash", "created_at");

-- CreateIndex
CREATE INDEX "reservation_submission_attempts_phone_hash_created_at_idx"
ON "reservation_submission_attempts"("phone_hash", "created_at");
