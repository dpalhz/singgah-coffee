import type { ExpensePaymentMethod, Prisma } from "@prisma/client";
import ExcelJS from "exceljs";
import { NextResponse } from "next/server";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { db } from "@/lib/db";
import {
  expenseDateWhere,
  expensePaymentLabel,
  EXPENSE_PAYMENT_METHODS,
} from "@/lib/expenses";
import { t } from "@/lib/i18n";
import { authorizeAdminAccess } from "@/lib/rbac";

function csvCell(value: unknown) {
  const raw = String(value ?? "");
  const text = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export async function GET(request: Request) {
  const denied = await authorizeAdminAccess(ADMIN_ACCESS_KEYS.expense.export);
  if (denied) return denied;
  const url = new URL(request.url);
  const q = url.searchParams.get("q")?.trim() || "";
  const categoryId = url.searchParams.get("category") || "";
  const payment = url.searchParams.get("payment") || "";
  const dateFilter = expenseDateWhere(
    url.searchParams.get("from") || "",
    url.searchParams.get("to") || "",
  );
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
    ...(dateFilter ? { expenseDate: dateFilter } : {}),
  };
  const expenses = await db.expense.findMany({
    where,
    include: { category: true },
    orderBy: [{ expenseDate: "desc" }, { createdAt: "desc" }],
  });
  const headers = [
    t("admin.expenses.field.date"),
    t("admin.expenses.field.title"),
    t("admin.expenses.field.category"),
    t("admin.expenses.field.amount"),
    t("admin.expenses.field.paymentMethod"),
    t("admin.expenses.field.vendor"),
    t("admin.expenses.field.notes"),
  ];
  const rows = expenses.map((expense) => [
    expense.expenseDate.toISOString().slice(0, 10),
    expense.title,
    expense.category.name,
    Number(expense.amount),
    expensePaymentLabel(expense.paymentMethod),
    expense.vendorName || "",
    expense.notes || "",
  ]);
  const baseName = t("admin.expenses.export.fileBase");

  if (url.searchParams.get("format") === "csv") {
    const csv = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
    return new Response(`\uFEFF${csv}`, {
      headers: {
        "Content-Disposition": `attachment; filename="${baseName}.csv"`,
        "Content-Type": "text/csv; charset=utf-8",
      },
    });
  }

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(t("admin.expenses.import.sheetExpenses"));
  worksheet.addRow(headers);
  rows.forEach((row) => worksheet.addRow(row));
  worksheet.getRow(1).font = { bold: true };
  worksheet.columns = [14, 32, 22, 18, 20, 24, 42].map((width) => ({ width }));
  worksheet.getColumn(4).numFmt = '"Rp" #,##0';
  const buffer = await workbook.xlsx.writeBuffer();
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Disposition": `attachment; filename="${baseName}.xlsx"`,
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    },
  });
}
