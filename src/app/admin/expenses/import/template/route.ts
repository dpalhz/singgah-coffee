import ExcelJS from "exceljs";
import { NextResponse } from "next/server";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { db } from "@/lib/db";
import { expensePaymentLabel, EXPENSE_PAYMENT_METHODS } from "@/lib/expenses";
import { t } from "@/lib/i18n";
import { authorizeAdminAccess } from "@/lib/rbac";

export async function GET() {
  const denied = await authorizeAdminAccess(ADMIN_ACCESS_KEYS.expense.templateDownload);
  if (denied) return denied;
  const categories = await db.expenseCategory.findMany({
    where: { isActive: true },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });
  const workbook = new ExcelJS.Workbook();
  const expenses = workbook.addWorksheet(t("admin.expenses.import.sheetExpenses"));
  expenses.addRow([
    "expense_date",
    "title",
    "category_slug",
    "amount",
    "payment_method",
    "vendor_name",
    "notes",
  ]);
  expenses.addRow([
    new Date().toISOString().slice(0, 10),
    t("admin.expenses.form.titlePlaceholder"),
    categories[0]?.slug || "other",
    250000,
    "CASH",
    "",
    "",
  ]);
  expenses.getRow(1).font = { bold: true };
  expenses.columns = [16, 32, 22, 18, 22, 28, 42].map((width) => ({ width }));
  expenses.getColumn(4).numFmt = '"Rp" #,##0';

  const categorySheet = workbook.addWorksheet(t("admin.expenses.import.sheetCategories"));
  categorySheet.addRow(["category_slug", t("admin.expenses.category.name")]);
  categories.forEach((category) => categorySheet.addRow([category.slug, category.name]));
  categorySheet.getRow(1).font = { bold: true };
  categorySheet.columns = [{ width: 24 }, { width: 32 }];

  const paymentSheet = workbook.addWorksheet(t("admin.expenses.import.sheetPayments"));
  paymentSheet.addRow(["payment_method", t("admin.expenses.field.description")]);
  EXPENSE_PAYMENT_METHODS.forEach((method) =>
    paymentSheet.addRow([method, expensePaymentLabel(method)]),
  );
  paymentSheet.getRow(1).font = { bold: true };
  paymentSheet.columns = [{ width: 24 }, { width: 32 }];

  const instructions = workbook.addWorksheet(t("admin.expenses.import.sheetInstructions"));
  instructions.addRow([t("admin.expenses.import.instructions")]);
  instructions.getColumn(1).width = 100;

  const buffer = await workbook.xlsx.writeBuffer();
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Disposition": `attachment; filename="${t("admin.expenses.import.templateFile")}"`,
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    },
  });
}
