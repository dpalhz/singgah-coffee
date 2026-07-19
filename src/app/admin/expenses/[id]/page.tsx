import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  FileText,
  Pencil,
  Store,
  Trash2,
  UserRound,
} from "lucide-react";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/Button";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { db } from "@/lib/db";
import { expensePaymentLabel, formatExpenseDate, formatRupiah } from "@/lib/expenses";
import { t } from "@/lib/i18n";
import { requirePagePermission } from "@/lib/rbac-page";
import { deleteExpense } from "../actions";

export default async function ExpenseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.expense.detail);
  if (denied) return denied;
  const { id } = await params;
  const expense = await db.expense.findUnique({
    where: { id },
    include: { category: true, createdBy: true, updatedBy: true },
  });
  if (!expense) notFound();
  const rows = [
    {
      label: t("admin.expenses.field.date"),
      value: formatExpenseDate(expense.expenseDate),
      icon: CalendarDays,
    },
    { label: t("admin.expenses.field.category"), value: expense.category.name, icon: FileText },
    {
      label: t("admin.expenses.field.paymentMethod"),
      value: expensePaymentLabel(expense.paymentMethod),
      icon: CreditCard,
    },
    { label: t("admin.expenses.field.vendor"), value: expense.vendorName || "—", icon: Store },
    {
      label: t("admin.expenses.field.createdBy"),
      value: expense.createdBy?.name || "—",
      icon: UserRound,
    },
    {
      label: t("admin.expenses.field.updatedBy"),
      value: expense.updatedBy?.name || "—",
      icon: UserRound,
    },
  ];

  return (
    <AdminShell title={t("admin.expenses.detail")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          href="/admin/expenses/records"
          prefix={<ArrowLeft className="h-4 w-4" />}
          variant="ghost"
        >
          {t("admin.expenses.back")}
        </Button>
        <div className="flex gap-2">
          <Button href={`/admin/expenses/${id}/edit`} prefix={<Pencil className="h-4 w-4" />}>
            {t("admin.expenses.editAction")}
          </Button>
          <form action={deleteExpense.bind(null, id)}>
            <Button prefix={<Trash2 className="h-4 w-4" />} type="submit" variant="danger">
              {t("admin.expenses.delete")}
            </Button>
          </form>
        </div>
      </div>
      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.6fr)]">
        <div className="card p-6">
          <p className="subtle text-xs font-black tracking-[0.16em] uppercase">
            {expense.category.name}
          </p>
          <h1 className="mt-2 text-2xl font-black">{expense.title}</h1>
          <p className="mt-3 text-3xl font-black text-[var(--accent)]">
            {formatRupiah(Number(expense.amount))}
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {rows.map(({ label, value, icon: Icon }) => (
              <div
                className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4"
                key={label}
              >
                <p className="subtle flex items-center gap-2 text-xs font-black uppercase">
                  <Icon className="h-4 w-4" />
                  {label}
                </p>
                <p className="mt-2 font-black">{value}</p>
              </div>
            ))}
          </div>
          {expense.notes ? (
            <div className="mt-5">
              <p className="subtle text-xs font-black uppercase">
                {t("admin.expenses.field.notes")}
              </p>
              <p className="mt-2 whitespace-pre-wrap">{expense.notes}</p>
            </div>
          ) : null}
        </div>
        <div className="card p-6">
          <h2 className="font-black">{t("admin.expenses.receipt.title")}</h2>
          {expense.receiptUrl ? (
            <a
              className="mt-4 flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--line)] bg-[var(--surface)] p-6 text-center font-black text-[var(--accent)] hover:border-[var(--accent)]"
              href={expense.receiptUrl}
              rel="noreferrer"
              target="_blank"
            >
              <FileText className="h-9 w-9" />
              {t("admin.expenses.receipt.open")}
            </a>
          ) : (
            <p className="subtle mt-4">{t("admin.expenses.receipt.none")}</p>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
