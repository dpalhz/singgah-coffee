import {
  ArrowDownRight,
  ArrowUpRight,
  FileDown,
  Plus,
  ReceiptText,
  WalletCards,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { Table, TBody, Td, THead, Th, Tr } from "@/components/ui/Table";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { getExpenseAnalytics } from "@/lib/expense-analytics";
import { formatExpenseDate, formatRupiah, resolveExpenseRange } from "@/lib/expenses";
import { requirePagePermission } from "@/lib/rbac-page";
import { formatText, t } from "@/lib/i18n";
import { ExpenseBarChart, CategoryBars } from "./ExpenseCharts";
import { ExpenseNav } from "./ExpenseNav";
import { ExpensePeriodFilter } from "./ExpensePeriodFilter";

function value(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ExpenseDashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.expense.dashboardView);
  if (denied) return denied;
  const params = await searchParams;
  let range;
  try {
    range = resolveExpenseRange({
      period: value(params.period),
      from: value(params.from),
      to: value(params.to),
    });
  } catch {
    range = resolveExpenseRange({ period: "month" });
  }
  const analytics = await getExpenseAnalytics(range);
  const reportParams = new URLSearchParams({ period: range.period });
  if (range.period === "custom") {
    reportParams.set("from", range.fromKey);
    reportParams.set("to", range.toKey);
  }

  const metrics = [
    {
      label: t("admin.expenses.metric.total"),
      value: formatRupiah(analytics.total),
      icon: WalletCards,
    },
    { label: t("admin.expenses.metric.count"), value: String(analytics.count), icon: ReceiptText },
    {
      label: t("admin.expenses.metric.average"),
      value: formatRupiah(analytics.averagePerDay),
      icon: WalletCards,
    },
    {
      label: t("admin.expenses.metric.change"),
      value: `${analytics.changePercent >= 0 ? "+" : ""}${analytics.changePercent.toFixed(1)}%`,
      icon: analytics.changePercent >= 0 ? ArrowUpRight : ArrowDownRight,
    },
  ];

  return (
    <AdminShell title={t("admin.expenses.dashboard")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ExpenseNav active="dashboard" />
        <div className="flex flex-wrap gap-2">
          <Button
            href={`/admin/expenses/report.pdf?${reportParams.toString()}`}
            prefix={<FileDown className="h-4 w-4" />}
          >
            {t("admin.expenses.dashboard.generatePdf")}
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

      <div className="mt-5">
        <ExpensePeriodFilter action="/admin/expenses" range={range} />
      </div>

      <Stagger className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value: metricValue, icon: Icon }) => (
          <StaggerItem key={label}>
            <div className="card flex min-h-28 items-center justify-between gap-4 p-5">
              <div>
                <p className="subtle text-xs font-black tracking-[0.12em] uppercase">{label}</p>
                <p className="mt-2 text-2xl font-black">{metricValue}</p>
              </div>
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]">
                <Icon className="h-5 w-5" />
              </span>
            </div>
          </StaggerItem>
        ))}
      </Stagger>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(20rem,1fr)]">
        <div className="card p-6">
          <p className="subtle text-xs font-black tracking-[0.16em] uppercase">
            {formatText("admin.expenses.dashboard.trendEyebrow", { range: range.label })}
          </p>
          <h2 className="mt-2 text-xl font-black">{t("admin.expenses.dashboard.trendTitle")}</h2>
          <div className="mt-5">
            <ExpenseBarChart data={analytics.trend} />
          </div>
        </div>
        <div className="card p-6">
          <p className="subtle text-xs font-black tracking-[0.16em] uppercase">
            {t("admin.expenses.dashboard.topCategoryEyebrow")}
          </p>
          <h2 className="mt-2 text-xl font-black">
            {t("admin.expenses.dashboard.compositionTitle")}
          </h2>
          <div className="mt-5">
            <CategoryBars data={analytics.categories.slice(0, 6)} />
          </div>
        </div>
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="p-6 pb-3">
          <p className="subtle text-xs font-black tracking-[0.16em] uppercase">
            {t("admin.expenses.dashboard.attentionEyebrow")}
          </p>
          <h2 className="mt-2 text-xl font-black">
            {t("admin.expenses.dashboard.highValueTitle")}
          </h2>
        </div>
        <Table>
          <THead>
            <Tr>
              <Th>{t("admin.expenses.field.date")}</Th>
              <Th>{t("admin.expenses.field.expense")}</Th>
              <Th>{t("admin.expenses.field.category")}</Th>
              <Th>{t("admin.expenses.field.vendor")}</Th>
              <Th>{t("admin.expenses.field.amount")}</Th>
            </Tr>
          </THead>
          <TBody>
            {analytics.highValue.length ? (
              analytics.highValue.map((expense) => (
                <Tr key={expense.id}>
                  <Td>{formatExpenseDate(expense.expenseDate)}</Td>
                  <Td>
                    <a
                      className="font-black hover:underline"
                      href={`/admin/expenses/${expense.id}`}
                    >
                      {expense.title}
                    </a>
                  </Td>
                  <Td>{expense.category.name}</Td>
                  <Td>{expense.vendorName || "—"}</Td>
                  <Td className="font-black">{formatRupiah(Number(expense.amount))}</Td>
                </Tr>
              ))
            ) : (
              <Tr>
                <Td colSpan={5}>{t("admin.expenses.chart.empty")}</Td>
              </Tr>
            )}
          </TBody>
        </Table>
      </div>
    </AdminShell>
  );
}
