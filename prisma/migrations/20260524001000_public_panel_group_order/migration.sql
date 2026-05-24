ALTER TABLE "public_panels"
ADD COLUMN "nav_group_order" INTEGER NOT NULL DEFAULT 0;

UPDATE "public_panels"
SET "nav_group_order" = "display_order"
WHERE "nav_group_order" = 0;
