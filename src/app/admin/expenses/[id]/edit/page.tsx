import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { db } from "@/lib/db";
import { requirePagePermission } from "@/lib/rbac-page";
import { t } from "@/lib/i18n";
import { updateExpense } from "../../actions";
import { ExpenseForm } from "../../ExpenseForm";

export default async function EditExpensePage({ params }: { params: Promise<{ id: string }> }) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.expense.edit);
  if (denied) return denied;
  const { id } = await params;
  const [expense, categories] = await Promise.all([
    db.expense.findUnique({ where: { id } }),
    db.expenseCategory.findMany({
      where: { OR: [{ isActive: true }, { expenses: { some: { id } } }] },
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    }),
  ]);
  if (!expense) notFound();
  return (
    <AdminShell title={t("admin.expenses.edit")}>
      <ExpenseForm
        action={updateExpense.bind(null, id)}
        categories={categories}
        expense={expense}
      />
    </AdminShell>
  );
}
