import type { ExpensePaymentMethod, Prisma } from "@prisma/client";
import { t, type TranslationKey } from "@/lib/i18n";

export const EXPENSE_PAYMENT_METHODS = [
  "CASH",
  "QRIS",
  "BANK_TRANSFER",
  "E_WALLET",
  "DEBIT_CARD",
  "CREDIT_CARD",
  "OTHER",
] as const satisfies readonly ExpensePaymentMethod[];

const EXPENSE_PAYMENT_LABEL_KEYS: Record<ExpensePaymentMethod, TranslationKey> = {
  CASH: "admin.expenses.payment.cash",
  QRIS: "admin.expenses.payment.qris",
  BANK_TRANSFER: "admin.expenses.payment.bankTransfer",
  E_WALLET: "admin.expenses.payment.eWallet",
  DEBIT_CARD: "admin.expenses.payment.debitCard",
  CREDIT_CARD: "admin.expenses.payment.creditCard",
  OTHER: "admin.expenses.payment.other",
};

export function expensePaymentLabel(method: ExpensePaymentMethod) {
  return t(EXPENSE_PAYMENT_LABEL_KEYS[method]);
}

export type ExpensePeriod = "week" | "month" | "year" | "custom";

export type ExpenseRange = {
  period: ExpensePeriod;
  from: Date;
  toExclusive: Date;
  previousFrom: Date;
  previousToExclusive: Date;
  fromKey: string;
  toKey: string;
  label: string;
};

const DAY_MS = 86_400_000;

function dateAtUtc(value: string) {
  return new Date(`${value}T00:00:00.000Z`);
}

function dateKey(value: Date) {
  return value.toISOString().slice(0, 10);
}

function cafeDateKey(value: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(value);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function addDays(value: Date, days: number) {
  return new Date(value.getTime() + days * DAY_MS);
}

function startOfWeek(value: Date) {
  const day = value.getUTCDay();
  return addDays(value, -(day === 0 ? 6 : day - 1));
}

function startOfMonth(value: Date) {
  return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), 1));
}

function startOfYear(value: Date) {
  return new Date(Date.UTC(value.getUTCFullYear(), 0, 1));
}

function formatRangeLabel(from: Date, toExclusive: Date) {
  const formatter = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return `${formatter.format(from)} – ${formatter.format(addDays(toExclusive, -1))}`;
}

export function resolveExpenseRange(input: {
  period?: string | null;
  from?: string | null;
  to?: string | null;
  now?: Date;
}): ExpenseRange {
  const now = input.now ?? new Date();
  const today = dateAtUtc(cafeDateKey(now));
  const requested = input.period;
  const period: ExpensePeriod =
    requested === "week" || requested === "year" || requested === "custom" ? requested : "month";

  let from: Date;
  let toExclusive: Date;

  if (period === "week") {
    from = startOfWeek(today);
    toExclusive = addDays(from, 7);
  } else if (period === "year") {
    from = startOfYear(today);
    toExclusive = new Date(Date.UTC(from.getUTCFullYear() + 1, 0, 1));
  } else if (period === "custom") {
    const validDate = /^\d{4}-\d{2}-\d{2}$/;
    if (!input.from || !input.to || !validDate.test(input.from) || !validDate.test(input.to)) {
      throw new Error(t("admin.expenses.validation.customRangeInvalid"));
    }
    from = dateAtUtc(input.from);
    const inclusiveTo = dateAtUtc(input.to);
    if (Number.isNaN(from.getTime()) || Number.isNaN(inclusiveTo.getTime()) || from > inclusiveTo) {
      throw new Error(t("admin.expenses.validation.customRangeInvalid"));
    }
    if ((inclusiveTo.getTime() - from.getTime()) / DAY_MS > 366) {
      throw new Error(t("admin.expenses.validation.rangeTooLong"));
    }
    toExclusive = addDays(inclusiveTo, 1);
  } else {
    from = startOfMonth(today);
    toExclusive = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + 1, 1));
  }

  const duration = toExclusive.getTime() - from.getTime();
  const previousToExclusive = from;
  const previousFrom =
    period === "month"
      ? new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() - 1, 1))
      : period === "year"
        ? new Date(Date.UTC(from.getUTCFullYear() - 1, 0, 1))
        : new Date(from.getTime() - duration);

  return {
    period,
    from,
    toExclusive,
    previousFrom,
    previousToExclusive,
    fromKey: dateKey(from),
    toKey: dateKey(addDays(toExclusive, -1)),
    label: formatRangeLabel(from, toExclusive),
  };
}

export function expenseDateWhere(from?: string, to?: string): Prisma.DateTimeFilter | undefined {
  const validDate = /^\d{4}-\d{2}-\d{2}$/;
  const filter: Prisma.DateTimeFilter = {};
  if (from && validDate.test(from)) filter.gte = dateAtUtc(from);
  if (to && validDate.test(to)) filter.lt = addDays(dateAtUtc(to), 1);
  return Object.keys(filter).length ? filter : undefined;
}

export function formatRupiah(value: number | string) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export function formatExpenseDate(value: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(value);
}

export function slugifyExpenseCategory(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
