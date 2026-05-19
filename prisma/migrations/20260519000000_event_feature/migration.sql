-- CreateEnum
CREATE TYPE "PublicationStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- AlterTable
ALTER TABLE "events"
ADD COLUMN "slug" TEXT,
ADD COLUMN "excerpt" TEXT,
ADD COLUMN "body" TEXT NOT NULL DEFAULT '',
ADD COLUMN "publication_status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
ADD COLUMN "published_at" TIMESTAMP(3);

-- Backfill slug from title with id fallback to guarantee uniqueness.
UPDATE "events"
SET "slug" = CONCAT(
    COALESCE(
      NULLIF(
        regexp_replace(lower("title"), '[^a-z0-9]+', '-', 'g'),
        ''
      ),
      'event'
    ),
    '-',
    substring("id" from 1 for 6)
  )
WHERE "slug" IS NULL;

ALTER TABLE "events"
ALTER COLUMN "slug" SET NOT NULL;

-- CreateTable
CREATE TABLE "event_images" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "image_url" TEXT NOT NULL,
    "alt_text" TEXT,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "event_images_pkey" PRIMARY KEY ("id")
);

-- Migrate legacy poster_url into the first event image for existing rows.
INSERT INTO "event_images" ("id", "event_id", "image_url", "alt_text", "display_order", "created_at")
SELECT
    CONCAT("id", '-hero'),
    "id",
    "poster_url",
    "title",
    0,
    CURRENT_TIMESTAMP
FROM "events"
WHERE "poster_url" IS NOT NULL AND "poster_url" <> '';

-- CreateIndex
CREATE UNIQUE INDEX "events_slug_key" ON "events"("slug");

-- AddForeignKey
ALTER TABLE "event_images"
ADD CONSTRAINT "event_images_event_id_fkey"
FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;
