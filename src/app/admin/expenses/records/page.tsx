import type { ExpensePaymentMethod, Prisma } from "@prisma/client";
import { Download, FileSpreadsheet, Plus, Search, Upload } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Pagination } from "@/components/admin/Pagination";
import { RowActions } from "@/components/admin/RowActions";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { Table, TBody, Td, THead, Th, Tr } from "@/components/ui/Table";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { ADMIN_PAGE_SIZE } from "@/lib/constants/admin-pages";
import { db } from "@/lib/db";
import {
  expensePaymentLabel,
  EXPENSE_PAYMENT_METHODS,
  expenseDateWhere,
  formatExpenseDate,
  formatRupiah,
} from "@/lib/expenses";
import { t } from "@/lib/i18n";
import { requirePagePermission } from "@/lib/rbac-page";
import { deleteExpense } from "../actions";
import { ExpenseNav } from "../ExpenseNav";

function value(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function buildHref(page: number, filters: Record<string, string>) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, item]) => {
    if (item) params.set(key, item);
  });
  params.set("page", String(page));
  return `/admin/expenses/records?${params.toString()}`;
}

export default async function ExpenseRecordsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.expense.list);
  if (denied) return denied;
  const params = await searchParams;
  const q = value(params.q)?.trim() || "";
  const categoryId = value(params.category) || "";
  const payment = value(params.payment) || "";
  const from = value(params.from) || "";
  const to = value(params.to) || "";
  const requestedPage = Math.max(1, Number(value(params.page) || 1) || 1);
  const where: Prisma.ExpenseWhereInput = {
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { vendorName: { contains: q, mode: "insensitive" } },
            { notes: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(EXPENSE_PAYMENT_METHODS.includes(payment as ExpensePaymentMethod)
      ? { paymentMethod: payment as ExpensePaymentMethod }
      : {}),
    ...(expenseDateWhere(from, to) ? { expenseDate: expenseDateWhere(from, to) } : {}),
  };
  const [categories, total] = await Promise.all([
    db.expenseCategory.findMany({ orderBy: [{ displayOrder: "asc" }, { name: "asc" }] }),
    db.expense.count({ where }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE.expenses));
  const page = Math.min(requestedPage, totalPages);
  const expenses = await db.expense.findMany({
    where,
    include: { category: true },
    orderBy: [{ expenseDate: "desc" }, { createdAt: "desc" }],
    skip: (page - 1) * ADMIN_PAGE_SIZE.expenses,
    take: ADMIN_PAGE_SIZE.expenses,
  });
  const filters = { q, category: categoryId, payment, from, to };
  const exportParams = new URLSearchParams(filters);

  return (
    <AdminShell title={t("admin.expenses.records")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ExpenseNav active="records" />
        <div className="flex flex-wrap gap-2">
          <Button
            href={`/admin/expenses/records/export?${exportParams.toString()}&format=csv`}
            prefix={<Download className="h-4 w-4" />}
          >
            {t("admin.expenses.records.csv")}
          </Button>
          <Button
            href={`/admin/expenses/records/export?${exportParams.toString()}&format=xlsx`}
            prefix={<FileSpreadsheet className="h-4 w-4" />}
          >
            {t("admin.expenses.records.excel")}
          </Button>
          <Button href="/admin/expenses/import" prefix={<Upload className="h-4 w-4" />}>
            {t("admin.expenses.nav.import")}
          </Button>
          <Button
            href="/admin/expenses/new"
            prefix={<Plus className="h-4 w-4" />}
            variant="primary"
          >
            {t("admin.expenses.add")}
          </Button>
        </div>
      </div>

      <form
        action="/admin/expenses/records"
        className="card mt-5 grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-[minmax(14rem,1fr)_repeat(4,minmax(9rem,auto))_auto]"
      >
        <Input
          defaultValue={q}
          name="q"
          placeholder={t("admin.expenses.records.searchPlaceholder")}
          prefix={<Search className="h-4 w-4" />}
        />
        <Select defaultValue={categoryId} name="category">
          <option value="">{t("admin.expenses.records.allCategories")}</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
        <Select defaultValue={payment} name="payment">
          <option value="">{t("admin.expenses.records.allPayments")}</option>
          {EXPENSE_PAYMENT_METHODS.map((method) => (
            <option key={method} value={method}>
              {expensePaymentLabel(method)}
            </option>
          ))}
        </Select>
        <Input
          aria-label={t("admin.expenses.period.from")}
          defaultValue={from}
          name="from"
          type="date"
        />
        <Input aria-label={t("admin.expenses.period.to")} defaultValue={to} name="to" type="date" />
        <Button type="submit" variant="secondary">
          {t("admin.expenses.records.filter")}
        </Button>
      </form>

      <div className="mt-5">
        <Table>
          <THead>
            <Tr>
              <Th>{t("admin.expenses.field.date")}</Th>
              <Th>{t("admin.expenses.field.expense")}</Th>
              <Th>{t("admin.expenses.field.category")}</Th>
              <Th>{t("admin.expenses.field.payment")}</Th>
              <Th>{t("admin.expenses.field.vendor")}</Th>
              <Th>{t("admin.expenses.field.amount")}</Th>
              <Th />
            </Tr>
          </THead>
          <TBody>
            {expenses.length ? (
              expenses.map((expense) => (
                <Tr key={expense.id}>
                  <Td>{formatExpenseDate(expense.expenseDate)}</Td>
                  <Td>
                    <a
                      className="font-black hover:underline"
                      href={`/admin/expenses/${expense.id}`}
                    >
                      {expense.title}
                    </a>
                    {expense.receiptUrl ? (
                      <p className="subtle mt-1 text-xs">{t("admin.expenses.receipt.available")}</p>
                    ) : null}
                  </Td>
                  <Td>
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: expense.category.color || "var(--accent)" }}
                      />
                      {expense.category.name}
                    </span>
                  </Td>
                  <Td>{expensePaymentLabel(expense.paymentMethod)}</Td>
                  <Td>{expense.vendorName || "—"}</Td>
                  <Td className="font-black">{formatRupiah(Number(expense.amount))}</Td>
                  <Td>
                    <RowActions
                      actions={[
                        { label: t("admin.expenses.view"), href: `/admin/expenses/${expense.id}` },
                        {
                          label: t("admin.expenses.editAction"),
                          href: `/admin/expenses/${expense.id}/edit`,
                        },
                        {
                          label: t("admin.expenses.delete"),
                          action: deleteExpense.bind(null, expense.id),
                          variant: "danger",
                        },
                      ]}
                    />
                  </Td>
                </Tr>
              ))
            ) : (
              <Tr>
                <Td colSpan={7}>{t("admin.expenses.records.empty")}</Td>
              </Tr>
            )}
          </TBody>
        </Table>
        <Pagination
          currentPage={page}
          getHref={(nextPage) => buildHref(nextPage, filters)}
          pageSize={ADMIN_PAGE_SIZE.expenses}
          totalItems={total}
        />
      </div>
    </AdminShell>
  );
}
