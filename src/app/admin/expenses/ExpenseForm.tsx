import type { ExpensePaymentMethod } from "@prisma/client";
import { ArrowLeft, FileText, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { expensePaymentLabel, EXPENSE_PAYMENT_METHODS } from "@/lib/expenses";
import { t } from "@/lib/i18n";
import { ExpenseReceiptField } from "./ExpenseReceiptField";

type Category = { id: string; name: string };
type ExpenseValue = {
  id: string;
  title: string;
  categoryId: string;
  expenseDate: Date;
  amount: { toString(): string };
  paymentMethod: ExpensePaymentMethod;
  vendorName: string | null;
  notes: string | null;
  receiptUrl: string | null;
};

export function ExpenseForm({
  action,
  categories,
  expense,
}: {
  action: (formData: FormData) => Promise<void>;
  categories: Category[];
  expense?: ExpenseValue;
}) {
  const editing = Boolean(expense);
  const date =
    expense?.expenseDate.toISOString().slice(0, 10) ?? new Date().toISOString().slice(0, 10);

  return (
    <form action={action} className="grid gap-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            href={editing ? `/admin/expenses/${expense!.id}` : "/admin/expenses/records"}
            prefix={<ArrowLeft className="h-4 w-4" />}
            size="sm"
            variant="ghost"
          >
            {t("admin.expenses.back")}
          </Button>
          <h1 className="text-xl font-black">
            {editing ? t("admin.expenses.edit") : t("admin.expenses.add")}
          </h1>
        </div>
      </div>

      <div className="card grid gap-5 p-6">
        <div>
          <p className="subtle text-xs font-black tracking-[0.16em] uppercase">
            {t("admin.expenses.form.basicEyebrow")}
          </p>
          <h2 className="mt-2 text-lg font-black">{t("admin.expenses.form.transactionTitle")}</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            className="sm:col-span-2"
            htmlFor="title"
            label={t("admin.expenses.field.title")}
            required
          >
            <Input
              defaultValue={expense?.title || ""}
              id="title"
              maxLength={120}
              name="title"
              placeholder={t("admin.expenses.form.titlePlaceholder")}
              required
            />
          </Field>
          <Field htmlFor="categoryId" label={t("admin.expenses.field.category")} required>
            <Select
              defaultValue={expense?.categoryId || ""}
              id="categoryId"
              name="categoryId"
              required
            >
              <option disabled value="">
                {t("admin.expenses.form.selectCategory")}
              </option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field htmlFor="expenseDate" label={t("admin.expenses.field.date")} required>
            <Input defaultValue={date} id="expenseDate" name="expenseDate" required type="date" />
          </Field>
          <Field htmlFor="amount" label={t("admin.expenses.field.amountRupiah")} required>
            <Input
              defaultValue={expense?.amount.toString() || ""}
              id="amount"
              min="1"
              name="amount"
              placeholder="250000"
              required
              step="0.01"
              type="number"
            />
          </Field>
          <Field htmlFor="paymentMethod" label={t("admin.expenses.field.paymentMethod")} required>
            <Select
              defaultValue={expense?.paymentMethod || "CASH"}
              id="paymentMethod"
              name="paymentMethod"
              required
            >
              {EXPENSE_PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {expensePaymentLabel(method)}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            className="sm:col-span-2"
            htmlFor="vendorName"
            label={t("admin.expenses.field.vendorSupplier")}
          >
            <Input
              defaultValue={expense?.vendorName || ""}
              id="vendorName"
              maxLength={120}
              name="vendorName"
              placeholder={t("admin.expenses.form.vendorPlaceholder")}
            />
          </Field>
          <Field className="sm:col-span-2" htmlFor="notes" label={t("admin.expenses.field.notes")}>
            <Textarea
              defaultValue={expense?.notes || ""}
              id="notes"
              maxLength={1000}
              name="notes"
              rows={4}
            />
          </Field>
        </div>
      </div>

      <div className="card grid gap-4 p-6">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--surface)]">
            <FileText className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-black">{t("admin.expenses.receipt.title")}</h2>
            <p className="subtle text-sm">{t("admin.expenses.receipt.help")}</p>
          </div>
        </div>
        <ExpenseReceiptField currentUrl={expense?.receiptUrl} />
      </div>

      <div className="flex justify-end gap-3">
        <Button href="/admin/expenses/records" variant="ghost">
          {t("admin.expenses.cancel")}
        </Button>
        <Button prefix={<Save className="h-4 w-4" />} type="submit" variant="primary">
          {editing ? t("admin.expenses.saveChanges") : t("admin.expenses.form.saveExpense")}
        </Button>
      </div>
    </form>
  );
}
