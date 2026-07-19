import { AdminShell } from "@/components/admin/AdminShell";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { requirePagePermission } from "@/lib/rbac-page";
import { ExpenseNav } from "../ExpenseNav";
import { ExpenseImportClient } from "./ExpenseImportClient";

export default async function ExpenseImportPage() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.expense.import);
  if (denied) return denied;
  const categories = await db.expenseCategory.findMany({
    where: { isActive: true },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    select: { slug: true, name: true },
  });
  return (
    <AdminShell title={t("admin.expenses.import")}>
      <ExpenseNav active="import" />
      <div className="mt-5">
        <ExpenseImportClient categories={categories} />
      </div>
    </AdminShell>
  );
}
