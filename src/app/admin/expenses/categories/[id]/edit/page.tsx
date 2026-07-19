import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { db } from "@/lib/db";
import { requirePagePermission } from "@/lib/rbac-page";
import { t } from "@/lib/i18n";
import { updateExpenseCategory } from "../../../actions";
import { ExpenseCategoryForm } from "../../CategoryForm";

export default async function EditExpenseCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.expense.categoryEdit);
  if (denied) return denied;
  const { id } = await params;
  const category = await db.expenseCategory.findUnique({ where: { id } });
  if (!category) notFound();
  return (
    <AdminShell title={t("admin.expenses.category.edit")}>
      <ExpenseCategoryForm action={updateExpenseCategory.bind(null, id)} category={category} />
    </AdminShell>
  );
}
