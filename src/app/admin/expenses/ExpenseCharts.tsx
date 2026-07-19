import { formatRupiah } from "@/lib/expenses";
import { t } from "@/lib/i18n";

export function ExpenseBarChart({
  data,
}: {
  data: { key: string; label: string; amount: number }[];
}) {
  const max = Math.max(...data.map((item) => item.amount), 1);
  if (!data.length) return <EmptyChart />;

  return (
    <div className="grid gap-3">
      <div className="flex h-64 items-end gap-2 overflow-x-auto border-b border-[var(--line)] px-2 pt-5">
        {data.map((item) => (
          <div
            className="group flex min-w-14 flex-1 flex-col items-center justify-end gap-2"
            key={item.key}
          >
            <span className="text-center text-[10px] font-black opacity-0 transition group-hover:opacity-100">
              {formatRupiah(item.amount)}
            </span>
            <div
              className="w-full max-w-16 rounded-t-lg bg-[var(--accent)] transition-all group-hover:opacity-80"
              style={{ height: `${Math.max(4, (item.amount / max) * 190)}px` }}
            />
            <span className="subtle pb-2 text-center text-[10px] font-bold whitespace-nowrap">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CategoryBars({
  data,
}: {
  data: { id: string; name: string; color: string | null; total: number; percentage: number }[];
}) {
  if (!data.length) return <EmptyChart />;
  return (
    <div className="grid gap-4">
      {data.map((item) => (
        <div className="grid gap-2" key={item.id}>
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="flex items-center gap-2 font-black">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: item.color || "var(--accent)" }}
              />
              {item.name}
            </span>
            <span className="text-right font-bold">
              {formatRupiah(item.total)} · {item.percentage.toFixed(1)}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[var(--surface)]">
            <div
              className="h-full rounded-full"
              style={{
                backgroundColor: item.color || "var(--accent)",
                width: `${Math.max(1, item.percentage)}%`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="subtle grid min-h-48 place-items-center rounded-xl border border-dashed border-[var(--line)] text-sm">
      {t("admin.expenses.chart.empty")}
    </div>
  );
}
