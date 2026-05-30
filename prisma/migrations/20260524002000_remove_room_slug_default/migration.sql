-- AlterTable: remove default empty string from rooms.slug
ALTER TABLE "rooms" ALTER COLUMN "slug" DROP DEFAULT;
