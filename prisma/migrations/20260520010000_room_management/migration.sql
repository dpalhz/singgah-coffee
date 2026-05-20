-- AlterTable: Add new columns to rooms
ALTER TABLE "rooms" ADD COLUMN "slug" TEXT NOT NULL DEFAULT '';
ALTER TABLE "rooms" ADD COLUMN "allow_shared" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "rooms" ADD COLUMN "allow_private" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "rooms" ADD COLUMN "price_per_hour" DECIMAL(12, 2);

-- Backfill slug from name for existing rows
UPDATE "rooms" SET "slug" = LOWER(REGEXP_REPLACE(TRIM("name"), '[^a-zA-Z0-9]+', '-', 'g')) WHERE "slug" = '';

-- Add unique constraint on slug
CREATE UNIQUE INDEX "rooms_slug_key" ON "rooms"("slug");

-- CreateTable: room_images
CREATE TABLE "room_images" (
    "id" TEXT NOT NULL,
    "room_id" TEXT NOT NULL,
    "image_url" TEXT NOT NULL,
    "alt_text" TEXT,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "room_images_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "room_images_room_id_idx" ON "room_images"("room_id");
ALTER TABLE "room_images" ADD CONSTRAINT "room_images_room_id_fkey" FOREIGN KEY ("room_id") REFERENCES "rooms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: room_operating_hours
CREATE TABLE "room_operating_hours" (
    "id" TEXT NOT NULL,
    "room_id" TEXT NOT NULL,
    "weekday" INTEGER NOT NULL,
    "open_time" TEXT NOT NULL,
    "close_time" TEXT NOT NULL,

    CONSTRAINT "room_operating_hours_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "room_operating_hours_room_id_weekday_key" ON "room_operating_hours"("room_id", "weekday");
ALTER TABLE "room_operating_hours" ADD CONSTRAINT "room_operating_hours_room_id_fkey" FOREIGN KEY ("room_id") REFERENCES "rooms"("id") ON DELETE CASCADE ON UPDATE CASCADE;
