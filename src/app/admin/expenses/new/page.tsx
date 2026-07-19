import { AdminShell } from "@/components/admin/AdminShell";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { db } from "@/lib/db";
import { requirePagePermission } from "@/lib/rbac-page";
import { t } from "@/lib/i18n";
import { createExpense } from "../actions";
import { ExpenseForm } from "../ExpenseForm";

export default async function NewExpensePage() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.expense.create);
  if (denied) return denied;
  const categories = await db.expenseCategory.findMany({
    where: { isActive: true },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });
  return (
    <AdminShell title={t("admin.expenses.add")}>
      <ExpenseForm action={createExpense} categories={categories} />
    </AdminShell>
  );
}
