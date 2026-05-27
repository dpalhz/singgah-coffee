ALTER TABLE "landing_widgets"
ADD COLUMN "template_key" TEXT NOT NULL DEFAULT 'default';

UPDATE "landing_widgets"
SET "template_key" = 'classic'
WHERE "key" = 'hero'
  AND "template_key" = 'default';
