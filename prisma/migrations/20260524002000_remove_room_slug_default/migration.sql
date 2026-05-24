-- AlterTable: remove default empty string from Room.slug
ALTER TABLE "Room" ALTER COLUMN "slug" DROP DEFAULT;
