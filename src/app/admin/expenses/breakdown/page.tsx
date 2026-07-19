import { AdminShell } from "@/components/admin/AdminShell";
import { Table, TBody, Td, THead, Th, Tr } from "@/components/ui/Table";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { getExpenseAnalytics } from "@/lib/expense-analytics";
import { formatRupiah, resolveExpenseRange } from "@/lib/expenses";
import { requirePagePermission } from "@/lib/rbac-page";
import { t } from "@/lib/i18n";
import { CategoryBars, ExpenseBarChart } from "../ExpenseCharts";
import { ExpenseNav } from "../ExpenseNav";
import { ExpensePeriodFilter } from "../ExpensePeriodFilter";

function value(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ExpenseBreakdownPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.expense.breakdownView);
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

  return (
    <AdminShell title={t("admin.expenses.breakdown")}>
      <ExpenseNav active="breakdown" />
      <div className="mt-5">
        <ExpensePeriodFilter action="/admin/expenses/breakdown" range={range} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="card p-6">
          <p className="subtle text-xs font-black uppercase">
            {t("admin.expenses.breakdown.categoryComposition")}
          </p>
          <h2 className="mt-2 text-xl font-black">{range.label}</h2>
          <div className="mt-5">
            <CategoryBars data={analytics.categories} />
          </div>
        </div>
        <div className="card p-6">
          <p className="subtle text-xs font-black uppercase">
            {t("admin.expenses.breakdown.timeTrend")}
          </p>
          <h2 className="mt-2 text-xl font-black">{t("admin.expenses.breakdown.timeBucket")}</h2>
          <div className="mt-5">
            <ExpenseBarChart data={analytics.trend} />
          </div>
        </div>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div>
          <h2 className="mb-3 text-lg font-black">
            {t("admin.expenses.breakdown.paymentMethods")}
          </h2>
          <Table>
            <THead>
              <Tr>
                <Th>{t("admin.expenses.field.paymentMethod")}</Th>
                <Th>{t("admin.expenses.metric.total")}</Th>
              </Tr>
            </THead>
            <TBody>
              {analytics.payments.length ? (
                analytics.payments.map((item) => (
                  <Tr key={item.method}>
                    <Td>{item.label}</Td>
                    <Td className="font-black">{formatRupiah(item.amount)}</Td>
                  </Tr>
                ))
              ) : (
                <Tr>
                  <Td colSpan={2}>{t("admin.expenses.breakdown.noData")}</Td>
                </Tr>
              )}
            </TBody>
          </Table>
        </div>
        <div>
          <h2 className="mb-3 text-lg font-black">{t("admin.expenses.breakdown.topVendors")}</h2>
          <Table>
            <THead>
              <Tr>
                <Th>{t("admin.expenses.field.vendor")}</Th>
                <Th>{t("admin.expenses.metric.total")}</Th>
              </Tr>
            </THead>
            <TBody>
              {analytics.vendors.length ? (
                analytics.vendors.map((item) => (
                  <Tr key={item.name}>
                    <Td>{item.name}</Td>
                    <Td className="font-black">{formatRupiah(item.amount)}</Td>
                  </Tr>
                ))
              ) : (
                <Tr>
                  <Td colSpan={2}>{t("admin.expenses.breakdown.noVendor")}</Td>
                </Tr>
              )}
            </TBody>
          </Table>
        </div>
      </div>
    </AdminShell>
  );
}
