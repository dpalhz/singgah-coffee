import { Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { RowActions } from "@/components/admin/RowActions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Table, TBody, Td, THead, Th, Tr } from "@/components/ui/Table";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { db } from "@/lib/db";
import { requirePagePermission } from "@/lib/rbac-page";
import { t } from "@/lib/i18n";
import { deleteExpenseCategory, toggleExpenseCategory } from "../actions";
import { ExpenseNav } from "../ExpenseNav";

export default async function ExpenseCategoriesPage() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.expense.categoryList);
  if (denied) return denied;
  const categories = await db.expenseCategory.findMany({
    include: { _count: { select: { expenses: true } } },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });
  return (
    <AdminShell title={t("admin.expenses.categories")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ExpenseNav active="categories" />
        <Button
          href="/admin/expenses/categories/new"
          prefix={<Plus className="h-4 w-4" />}
          variant="primary"
        >
          {t("admin.expenses.category.add")}
        </Button>
      </div>
      <div className="mt-5">
        <Table>
          <THead>
            <Tr>
              <Th>{t("admin.expenses.field.order")}</Th>
              <Th>{t("admin.expenses.field.category")}</Th>
              <Th>{t("admin.expenses.field.slug")}</Th>
              <Th>{t("admin.expenses.field.status")}</Th>
              <Th>{t("admin.expenses.field.recordCount")}</Th>
              <Th />
            </Tr>
          </THead>
          <TBody>
            {categories.length ? (
              categories.map((category) => (
                <Tr key={category.id}>
                  <Td>{category.displayOrder}</Td>
                  <Td>
                    <span className="flex items-center gap-2 font-black">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: category.color || "var(--accent)" }}
                      />
                      {category.name}
                    </span>
                    {category.description ? (
                      <p className="subtle mt-1 text-xs">{category.description}</p>
                    ) : null}
                  </Td>
                  <Td>
                    <code>{category.slug}</code>
                  </Td>
                  <Td>
                    <StatusBadge variant={category.isActive ? "success" : "neutral"}>
                      {category.isActive
                        ? t("admin.expenses.active")
                        : t("admin.expenses.inactive")}
                    </StatusBadge>
                  </Td>
                  <Td>{category._count.expenses}</Td>
                  <Td>
                    <RowActions
                      actions={[
                        {
                          label: t("admin.expenses.editAction"),
                          href: `/admin/expenses/categories/${category.id}/edit`,
                        },
                        {
                          label: category.isActive
                            ? t("admin.expenses.category.deactivate")
                            : t("admin.expenses.category.activate"),
                          action: toggleExpenseCategory.bind(null, category.id),
                        },
                        ...(category._count.expenses
                          ? []
                          : [
                              {
                                label: t("admin.expenses.delete"),
                                action: deleteExpenseCategory.bind(null, category.id),
                                variant: "danger" as const,
                              },
                            ]),
                      ]}
                    />
                  </Td>
                </Tr>
              ))
            ) : (
              <Tr>
                <Td colSpan={6}>{t("admin.expenses.category.empty")}</Td>
              </Tr>
            )}
          </TBody>
        </Table>
      </div>
    </AdminShell>
  );
}
