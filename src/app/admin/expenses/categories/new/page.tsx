import { AdminShell } from "@/components/admin/AdminShell";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { requirePagePermission } from "@/lib/rbac-page";
import { t } from "@/lib/i18n";
import { createExpenseCategory } from "../../actions";
import { ExpenseCategoryForm } from "../CategoryForm";

export default async function NewExpenseCategoryPage() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.expense.categoryCreate);
  if (denied) return denied;
  return (
    <AdminShell title={t("admin.expenses.category.add")}>
      <ExpenseCategoryForm action={createExpenseCategory} />
    </AdminShell>
  );
}
