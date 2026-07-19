CREATE TYPE "ExpensePaymentMethod" AS ENUM (
  'CASH',
  'QRIS',
  'BANK_TRANSFER',
  'E_WALLET',
  'DEBIT_CARD',
  'CREDIT_CARD',
  'OTHER'
);

CREATE TABLE "expense_categories" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "description" TEXT,
  "color" TEXT,
  "display_order" INTEGER NOT NULL DEFAULT 0,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "expense_categories_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "expenses" (
  "id" TEXT NOT NULL,
  "category_id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "vendor_name" TEXT,
  "expense_date" DATE NOT NULL,
  "amount" DECIMAL(12,2) NOT NULL,
  "payment_method" "ExpensePaymentMethod" NOT NULL DEFAULT 'CASH',
  "receipt_url" TEXT,
  "notes" TEXT,
  "created_by_id" TEXT,
  "updated_by_id" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "expenses_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "expense_categories_slug_key" ON "expense_categories"("slug");
CREATE INDEX "expense_categories_is_active_display_order_idx" ON "expense_categories"("is_active", "display_order");
CREATE INDEX "expenses_category_id_idx" ON "expenses"("category_id");
CREATE INDEX "expenses_expense_date_idx" ON "expenses"("expense_date");
CREATE INDEX "expenses_payment_method_idx" ON "expenses"("payment_method");
CREATE INDEX "expenses_created_by_id_idx" ON "expenses"("created_by_id");
CREATE INDEX "expenses_updated_by_id_idx" ON "expenses"("updated_by_id");

ALTER TABLE "expenses"
  ADD CONSTRAINT "expenses_category_id_fkey"
  FOREIGN KEY ("category_id") REFERENCES "expense_categories"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "expenses"
  ADD CONSTRAINT "expenses_created_by_id_fkey"
  FOREIGN KEY ("created_by_id") REFERENCES "admin_users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "expenses"
  ADD CONSTRAINT "expenses_updated_by_id_fkey"
  FOREIGN KEY ("updated_by_id") REFERENCES "admin_users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

INSERT INTO "expense_categories" (
  "id", "name", "slug", "color", "display_order", "is_active", "created_at", "updated_at"
) VALUES
  ('expcat_ingredients', 'Bahan Baku', 'ingredients', '#B45309', 1, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('expcat_packaging', 'Kemasan', 'packaging', '#0369A1', 2, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('expcat_utilities', 'Utilitas', 'utilities', '#7C3AED', 3, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('expcat_rent', 'Sewa', 'rent', '#BE123C', 4, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('expcat_payroll', 'Gaji', 'payroll', '#15803D', 5, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('expcat_maintenance', 'Pemeliharaan', 'maintenance', '#475569', 6, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('expcat_marketing', 'Pemasaran', 'marketing', '#C026D3', 7, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('expcat_event', 'Acara', 'event', '#EA580C', 8, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('expcat_operations', 'Operasional', 'operations', '#0F766E', 9, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('expcat_other', 'Lainnya', 'other', '#64748B', 10, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "modules" (
  "id", "key", "name", "description", "created_at", "updated_at"
) VALUES (
  'module_expenses',
  'expenses',
  'Manajemen Pengeluaran',
  'Dashboard, catatan, kategori, laporan, dan impor pengeluaran operasional.',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
)
ON CONFLICT ("key") DO NOTHING;

INSERT INTO "permissions" (
  "id", "name", "description", "access_key", "created_at", "updated_at"
) VALUES
  ('perm_expense_dashboard_view', 'Lihat Dashboard Pengeluaran', 'Mengizinkan melihat dashboard dan metrik pengeluaran.', 'admin.expense.dashboard.view', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('perm_expense_breakdown_view', 'Lihat Rincian Pengeluaran', 'Mengizinkan melihat rincian visual pengeluaran.', 'admin.expense.breakdown.view', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('perm_expense_list', 'Lihat Daftar Pengeluaran', 'Mengizinkan melihat catatan pengeluaran.', 'admin.expense.list', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('perm_expense_detail', 'Lihat Detail Pengeluaran', 'Mengizinkan melihat detail pengeluaran.', 'admin.expense.detail', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('perm_expense_create', 'Buat Pengeluaran', 'Mengizinkan membuat pengeluaran.', 'admin.expense.create', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('perm_expense_edit', 'Edit Pengeluaran', 'Mengizinkan mengubah pengeluaran.', 'admin.expense.edit', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('perm_expense_delete', 'Hapus Pengeluaran', 'Mengizinkan menghapus pengeluaran.', 'admin.expense.delete', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('perm_expense_export', 'Ekspor Pengeluaran', 'Mengizinkan ekspor Excel atau CSV.', 'admin.expense.export', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('perm_expense_import', 'Impor Pengeluaran', 'Mengizinkan impor pengeluaran dari Excel.', 'admin.expense.import', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('perm_expense_template_download', 'Unduh Template Pengeluaran', 'Mengizinkan mengunduh template impor Excel.', 'admin.expense.template.download', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('perm_expense_pdf_generate', 'Buat PDF Pengeluaran', 'Mengizinkan membuat laporan PDF dashboard pengeluaran.', 'admin.expense.pdf.generate', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('perm_expense_category_list', 'Lihat Kategori Pengeluaran', 'Mengizinkan melihat kategori pengeluaran.', 'admin.expense-category.list', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('perm_expense_category_create', 'Buat Kategori Pengeluaran', 'Mengizinkan membuat kategori pengeluaran.', 'admin.expense-category.create', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('perm_expense_category_edit', 'Edit Kategori Pengeluaran', 'Mengizinkan mengubah kategori pengeluaran.', 'admin.expense-category.edit', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('perm_expense_category_delete', 'Hapus Kategori Pengeluaran', 'Mengizinkan menghapus kategori pengeluaran yang belum digunakan.', 'admin.expense-category.delete', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("access_key") DO NOTHING;

INSERT INTO "module_permissions" ("id", "module_id", "permission_id")
SELECT
  'mp_expense_' || regexp_replace(permission."access_key", '[^a-zA-Z0-9]+', '_', 'g'),
  module."id",
  permission."id"
FROM "modules" module
JOIN "permissions" permission ON permission."access_key" IN (
  'admin.expense.dashboard.view',
  'admin.expense.breakdown.view',
  'admin.expense.list',
  'admin.expense.detail',
  'admin.expense.create',
  'admin.expense.edit',
  'admin.expense.delete',
  'admin.expense.export',
  'admin.expense.import',
  'admin.expense.template.download',
  'admin.expense.pdf.generate',
  'admin.expense-category.list',
  'admin.expense-category.create',
  'admin.expense-category.edit',
  'admin.expense-category.delete'
)
WHERE module."key" = 'expenses'
ON CONFLICT ("module_id", "permission_id") DO NOTHING;
