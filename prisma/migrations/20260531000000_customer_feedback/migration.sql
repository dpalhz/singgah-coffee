CREATE TABLE "customer_feedbacks" (
  "id" TEXT NOT NULL,
  "customer_name" TEXT NOT NULL,
  "customer_role" TEXT,
  "avatar_url" TEXT,
  "quote" TEXT NOT NULL,
  "rating" INTEGER NOT NULL DEFAULT 5,
  "highlight" TEXT,
  "display_order" INTEGER NOT NULL DEFAULT 0,
  "is_featured" BOOLEAN NOT NULL DEFAULT false,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "customer_feedbacks_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "customer_feedbacks_is_active_display_order_idx" ON "customer_feedbacks"("is_active", "display_order");

INSERT INTO "landing_widgets" (
  "id",
  "key",
  "label",
  "description",
  "display_order",
  "template_key",
  "is_enabled",
  "created_at",
  "updated_at"
)
VALUES (
  'landing-widget-feedback',
  'feedback',
  'Feedback Pelanggan',
  'Review pelanggan dengan rating bintang dan marquee dua baris.',
  7,
  'horizon',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
)
ON CONFLICT ("key") DO NOTHING;

UPDATE "landing_widgets"
SET "display_order" = 8,
    "updated_at" = CURRENT_TIMESTAMP
WHERE "key" = 'reserveCta'
  AND "display_order" < 8;
