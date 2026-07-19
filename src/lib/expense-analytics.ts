import type { ExpensePaymentMethod } from "@prisma/client";
import { db } from "@/lib/db";
import { expensePaymentLabel, type ExpenseRange } from "@/lib/expenses";

const DAY_MS = 86_400_000;

function dateKey(value: Date) {
  return value.toISOString().slice(0, 10);
}

function dateAtUtc(value: string) {
  return new Date(`${value}T00:00:00.000Z`);
}

function addDays(value: Date, days: number) {
  return new Date(value.getTime() + days * DAY_MS);
}

function startOfWeek(value: Date) {
  const day = value.getUTCDay();
  return addDays(value, -(day === 0 ? 6 : day - 1));
}

function bucketKey(date: Date, range: ExpenseRange) {
  const days = Math.ceil((range.toExclusive.getTime() - range.from.getTime()) / DAY_MS);
  if (days <= 31) return dateKey(date);
  if (days <= 180) return dateKey(startOfWeek(date));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function bucketLabel(key: string) {
  if (/^\d{4}-\d{2}$/.test(key)) {
    return new Intl.DateTimeFormat("id-ID", {
      month: "short",
      year: "2-digit",
      timeZone: "UTC",
    }).format(dateAtUtc(`${key}-01`));
  }
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(dateAtUtc(key));
}

export async function getExpenseAnalytics(range: ExpenseRange) {
  const rows = await db.expense.findMany({
    where: { expenseDate: { gte: range.previousFrom, lt: range.toExclusive } },
    include: { category: true },
    orderBy: [{ amount: "desc" }, { expenseDate: "desc" }],
  });
  const current = rows.filter(
    (row) => row.expenseDate >= range.from && row.expenseDate < range.toExclusive,
  );
  const previous = rows.filter(
    (row) => row.expenseDate >= range.previousFrom && row.expenseDate < range.previousToExclusive,
  );
  const total = current.reduce((sum, row) => sum + Number(row.amount), 0);
  const previousTotal = previous.reduce((sum, row) => sum + Number(row.amount), 0);
  const durationDays = Math.max(
    1,
    Math.ceil((range.toExclusive.getTime() - range.from.getTime()) / DAY_MS),
  );
  const changePercent = previousTotal
    ? ((total - previousTotal) / previousTotal) * 100
    : total
      ? 100
      : 0;
  const trendMap = new Map<string, number>();
  const categoryMap = new Map<
    string,
    { id: string; name: string; color: string | null; total: number; count: number }
  >();
  const paymentMap = new Map<ExpensePaymentMethod, number>();
  const vendorMap = new Map<string, number>();

  for (const row of current) {
    const amount = Number(row.amount);
    const key = bucketKey(row.expenseDate, range);
    trendMap.set(key, (trendMap.get(key) ?? 0) + amount);
    const category = categoryMap.get(row.categoryId) ?? {
      id: row.categoryId,
      name: row.category.name,
      color: row.category.color,
      total: 0,
      count: 0,
    };
    category.total += amount;
    category.count += 1;
    categoryMap.set(row.categoryId, category);
    paymentMap.set(row.paymentMethod, (paymentMap.get(row.paymentMethod) ?? 0) + amount);
    if (row.vendorName)
      vendorMap.set(row.vendorName, (vendorMap.get(row.vendorName) ?? 0) + amount);
  }

  const categories = Array.from(categoryMap.values())
    .sort((a, b) => b.total - a.total)
    .map((category) => ({
      ...category,
      percentage: total ? (category.total / total) * 100 : 0,
    }));

  return {
    total,
    previousTotal,
    count: current.length,
    averagePerDay: total / durationDays,
    changePercent,
    trend: Array.from(trendMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, amount]) => ({ key, label: bucketLabel(key), amount })),
    categories,
    payments: Array.from(paymentMap.entries())
      .map(([method, amount]) => ({ method, label: expensePaymentLabel(method), amount }))
      .sort((a, b) => b.amount - a.amount),
    vendors: Array.from(vendorMap.entries())
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 10),
    highValue: current.slice(0, 8),
  };
}
