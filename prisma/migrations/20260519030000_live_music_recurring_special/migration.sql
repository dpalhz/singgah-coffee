-- CreateEnum
CREATE TYPE "LiveMusicScheduleType" AS ENUM ('ROUTINE', 'SPECIAL');

-- AlterTable
ALTER TABLE "live_music_schedules"
ADD COLUMN "schedule_type" "LiveMusicScheduleType" NOT NULL DEFAULT 'SPECIAL',
ADD COLUMN "weekday" INTEGER,
ALTER COLUMN "schedule_date" DROP NOT NULL;

-- Backfill existing data
UPDATE "live_music_schedules"
SET "schedule_type" = 'SPECIAL'
WHERE "schedule_type" IS NULL;

-- CreateIndex
CREATE INDEX "live_music_schedules_schedule_type_status_idx"
ON "live_music_schedules"("schedule_type", "status");

-- CreateIndex
CREATE INDEX "live_music_schedules_weekday_status_idx"
ON "live_music_schedules"("weekday", "status");

-- CreateIndex
CREATE INDEX "live_music_schedules_schedule_date_status_idx"
ON "live_music_schedules"("schedule_date", "status");
