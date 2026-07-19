import { CalendarRange } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import type { ExpenseRange } from "@/lib/expenses";
import { t } from "@/lib/i18n";

export function ExpensePeriodFilter({ range, action }: { range: ExpenseRange; action: string }) {
  return (
    <form action={action} className="card flex flex-wrap items-end gap-3 p-4">
      <label className="grid gap-1 text-xs font-black text-[var(--muted)]">
        {t("admin.expenses.period.label")}
        <Select defaultValue={range.period} name="period" selectClassName="min-w-36">
          <option value="week">{t("admin.expenses.period.week")}</option>
          <option value="month">{t("admin.expenses.period.month")}</option>
          <option value="year">{t("admin.expenses.period.year")}</option>
          <option value="custom">{t("admin.expenses.period.custom")}</option>
        </Select>
      </label>
      <label className="grid gap-1 text-xs font-black text-[var(--muted)]">
        {t("admin.expenses.period.from")}
        <Input defaultValue={range.fromKey} name="from" type="date" />
      </label>
      <label className="grid gap-1 text-xs font-black text-[var(--muted)]">
        {t("admin.expenses.period.to")}
        <Input defaultValue={range.toKey} name="to" type="date" />
      </label>
      <Button prefix={<CalendarRange className="h-4 w-4" />} type="submit" variant="secondary">
        {t("admin.expenses.period.apply")}
      </Button>
    </form>
  );
}
