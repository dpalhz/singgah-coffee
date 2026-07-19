"use server";

import type { ExpensePaymentMethod } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { db } from "@/lib/db";
import { EXPENSE_PAYMENT_METHODS, slugifyExpenseCategory } from "@/lib/expenses";
import { formatText, t } from "@/lib/i18n";
import { auditRbacChange, requirePermission } from "@/lib/rbac";
import { saveUploadedReceipt } from "@/lib/upload";

function toastUrl(pathname: string, message: string, type: "success" | "error" = "success") {
  const params = new URLSearchParams({ toast: message, toastType: type });
  return `${pathname}?${params.toString()}`;
}

function revalidateExpenses(id?: string) {
  revalidatePath("/admin/expenses");
  revalidatePath("/admin/expenses/breakdown");
  revalidatePath("/admin/expenses/records");
  revalidatePath("/admin/expenses/categories");
  revalidatePath("/admin/dashboard");
  if (id) {
    revalidatePath(`/admin/expenses/${id}`);
    revalidatePath(`/admin/expenses/${id}/edit`);
  }
}

const expenseSchema = z.object({
  title: z.string().trim().min(1, t("admin.expenses.validation.titleRequired")).max(120),
  categoryId: z.string().trim().min(1, t("admin.expenses.validation.categoryRequired")),
  expenseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, t("admin.expenses.validation.dateInvalid")),
  amount: z.coerce.number().positive(t("admin.expenses.validation.amountPositive")),
  paymentMethod: z.enum(EXPENSE_PAYMENT_METHODS),
  vendorName: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(1000).optional(),
});

function parseExpense(formData: FormData) {
  return expenseSchema.safeParse({
    title: formData.get("title"),
    categoryId: formData.get("categoryId"),
    expenseDate: formData.get("expenseDate"),
    amount: formData.get("amount"),
    paymentMethod: formData.get("paymentMethod"),
    vendorName: formData.get("vendorName"),
    notes: formData.get("notes"),
  });
}

async function uploadReceipt(formData: FormData, prefix: string) {
  const file = formData.get("receipt");
  if (!(file instanceof File) || !file.size) return { url: "", error: "" };
  const result = await saveUploadedReceipt(file, "expenses", prefix);
  return result.ok ? { url: result.url, error: "" } : { url: "", error: result.error };
}

async function activeCategoryExists(id: string) {
  return db.expenseCategory.findFirst({ where: { id, isActive: true }, select: { id: true } });
}

export async function createExpense(formData: FormData) {
  const actor = await requirePermission(ADMIN_ACCESS_KEYS.expense.create);
  const parsed = parseExpense(formData);
  if (!parsed.success) {
    redirect(
      toastUrl(
        "/admin/expenses/new",
        parsed.error.issues[0]?.message ?? t("admin.expenses.validation.dataInvalid"),
        "error",
      ),
    );
  }
  if (!(await activeCategoryExists(parsed.data.categoryId))) {
    redirect(
      toastUrl("/admin/expenses/new", t("admin.expenses.validation.categoryUnavailable"), "error"),
    );
  }

  const receipt = await uploadReceipt(
    formData,
    slugifyExpenseCategory(parsed.data.title) || "receipt",
  );
  if (receipt.error) redirect(toastUrl("/admin/expenses/new", receipt.error, "error"));

  const expense = await db.expense.create({
    data: {
      ...parsed.data,
      expenseDate: new Date(`${parsed.data.expenseDate}T00:00:00.000Z`),
      vendorName: parsed.data.vendorName || null,
      notes: parsed.data.notes || null,
      receiptUrl: receipt.url || null,
      createdById: actor.id,
      updatedById: actor.id,
    },
    include: { category: true },
  });

  await auditRbacChange({
    actor,
    action: "expense.created",
    targetType: "expense",
    targetId: expense.id,
    newValue: expense,
  });
  revalidateExpenses(expense.id);
  redirect(toastUrl("/admin/expenses/records", t("admin.expenses.toast.created")));
}

export async function updateExpense(id: string, formData: FormData) {
  const actor = await requirePermission(ADMIN_ACCESS_KEYS.expense.edit);
  const current = await db.expense.findUnique({ where: { id }, include: { category: true } });
  if (!current) redirect("/admin/expenses/records");

  const parsed = parseExpense(formData);
  if (!parsed.success) {
    redirect(
      toastUrl(
        `/admin/expenses/${id}/edit`,
        parsed.error.issues[0]?.message ?? t("admin.expenses.validation.dataInvalid"),
        "error",
      ),
    );
  }
  if (
    parsed.data.categoryId !== current.categoryId &&
    !(await activeCategoryExists(parsed.data.categoryId))
  ) {
    redirect(
      toastUrl(
        `/admin/expenses/${id}/edit`,
        t("admin.expenses.validation.categoryInactive"),
        "error",
      ),
    );
  }

  const receipt = await uploadReceipt(
    formData,
    slugifyExpenseCategory(parsed.data.title) || "receipt",
  );
  if (receipt.error) redirect(toastUrl(`/admin/expenses/${id}/edit`, receipt.error, "error"));
  const removeReceipt = formData.get("removeReceipt") === "on";

  const updated = await db.expense.update({
    where: { id },
    data: {
      ...parsed.data,
      expenseDate: new Date(`${parsed.data.expenseDate}T00:00:00.000Z`),
      vendorName: parsed.data.vendorName || null,
      notes: parsed.data.notes || null,
      receiptUrl: receipt.url || (removeReceipt ? null : current.receiptUrl),
      updatedById: actor.id,
    },
    include: { category: true },
  });

  await auditRbacChange({
    actor,
    action: "expense.updated",
    targetType: "expense",
    targetId: id,
    previousValue: current,
    newValue: updated,
  });
  revalidateExpenses(id);
  redirect(toastUrl(`/admin/expenses/${id}`, t("admin.expenses.toast.saved")));
}

export async function deleteExpense(id: string) {
  const actor = await requirePermission(ADMIN_ACCESS_KEYS.expense.delete);
  const current = await db.expense.findUnique({ where: { id }, include: { category: true } });
  if (!current) redirect("/admin/expenses/records");
  await db.expense.delete({ where: { id } });
  await auditRbacChange({
    actor,
    action: "expense.deleted",
    targetType: "expense",
    targetId: id,
    previousValue: current,
  });
  revalidateExpenses(id);
  redirect(toastUrl("/admin/expenses/records", t("admin.expenses.toast.deleted")));
}

const categorySchema = z.object({
  name: z.string().trim().min(1, t("admin.expenses.validation.categoryNameRequired")).max(80),
  slug: z.string().trim().min(1).max(80),
  description: z.string().trim().max(240).optional(),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, t("admin.expenses.validation.colorInvalid"))
    .optional()
    .or(z.literal("")),
  displayOrder: z.coerce.number().int().min(0).default(0),
});

function parseCategory(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  return categorySchema.safeParse({
    name,
    slug:
      slugifyExpenseCategory(String(formData.get("slug") || "")) || slugifyExpenseCategory(name),
    description: formData.get("description"),
    color: formData.get("color"),
    displayOrder: formData.get("displayOrder"),
  });
}

export async function createExpenseCategory(formData: FormData) {
  const actor = await requirePermission(ADMIN_ACCESS_KEYS.expense.categoryCreate);
  const parsed = parseCategory(formData);
  if (!parsed.success) {
    redirect(
      toastUrl(
        "/admin/expenses/categories/new",
        parsed.error.issues[0]?.message ?? t("admin.expenses.validation.dataInvalid"),
        "error",
      ),
    );
  }
  const duplicate = await db.expenseCategory.findUnique({ where: { slug: parsed.data.slug } });
  if (duplicate)
    redirect(
      toastUrl(
        "/admin/expenses/categories/new",
        t("admin.expenses.validation.slugExists"),
        "error",
      ),
    );

  const category = await db.expenseCategory.create({
    data: {
      ...parsed.data,
      description: parsed.data.description || null,
      color: parsed.data.color || null,
      isActive: formData.has("isActive"),
    },
  });
  await auditRbacChange({
    actor,
    action: "expense_category.created",
    targetType: "expense_category",
    targetId: category.id,
    newValue: category,
  });
  revalidateExpenses();
  redirect(toastUrl("/admin/expenses/categories", t("admin.expenses.toast.categoryCreated")));
}

export async function updateExpenseCategory(id: string, formData: FormData) {
  const actor = await requirePermission(ADMIN_ACCESS_KEYS.expense.categoryEdit);
  const current = await db.expenseCategory.findUnique({ where: { id } });
  if (!current) redirect("/admin/expenses/categories");
  const parsed = parseCategory(formData);
  if (!parsed.success) {
    redirect(
      toastUrl(
        `/admin/expenses/categories/${id}/edit`,
        parsed.error.issues[0]?.message ?? t("admin.expenses.validation.dataInvalid"),
        "error",
      ),
    );
  }
  const duplicate = await db.expenseCategory.findFirst({
    where: { slug: parsed.data.slug, id: { not: id } },
  });
  if (duplicate)
    redirect(
      toastUrl(
        `/admin/expenses/categories/${id}/edit`,
        t("admin.expenses.validation.slugExists"),
        "error",
      ),
    );

  const category = await db.expenseCategory.update({
    where: { id },
    data: {
      ...parsed.data,
      description: parsed.data.description || null,
      color: parsed.data.color || null,
      isActive: formData.has("isActive"),
    },
  });
  await auditRbacChange({
    actor,
    action: "expense_category.updated",
    targetType: "expense_category",
    targetId: id,
    previousValue: current,
    newValue: category,
  });
  revalidateExpenses();
  redirect(toastUrl("/admin/expenses/categories", t("admin.expenses.toast.categorySaved")));
}

export async function toggleExpenseCategory(id: string) {
  const actor = await requirePermission(ADMIN_ACCESS_KEYS.expense.categoryEdit);
  const current = await db.expenseCategory.findUniqueOrThrow({ where: { id } });
  const category = await db.expenseCategory.update({
    where: { id },
    data: { isActive: !current.isActive },
  });
  await auditRbacChange({
    actor,
    action: "expense_category.status_updated",
    targetType: "expense_category",
    targetId: id,
    previousValue: current,
    newValue: category,
  });
  revalidateExpenses();
}

export async function deleteExpenseCategory(id: string) {
  const actor = await requirePermission(ADMIN_ACCESS_KEYS.expense.categoryDelete);
  const current = await db.expenseCategory.findUnique({
    where: { id },
    include: { _count: { select: { expenses: true } } },
  });
  if (!current) redirect("/admin/expenses/categories");
  if (current._count.expenses) {
    redirect(
      toastUrl("/admin/expenses/categories", t("admin.expenses.toast.categoryUsed"), "error"),
    );
  }
  await db.expenseCategory.delete({ where: { id } });
  await auditRbacChange({
    actor,
    action: "expense_category.deleted",
    targetType: "expense_category",
    targetId: id,
    previousValue: current,
  });
  revalidateExpenses();
  redirect(toastUrl("/admin/expenses/categories", t("admin.expenses.toast.categoryDeleted")));
}

const importRowSchema = expenseSchema
  .extend({
    categorySlug: z.string().trim().min(1),
  })
  .omit({ categoryId: true });

export async function importExpenses(formData: FormData) {
  const actor = await requirePermission(ADMIN_ACCESS_KEYS.expense.import);
  let rawRows: unknown;
  try {
    rawRows = JSON.parse(String(formData.get("rows") || "[]"));
  } catch {
    redirect(
      toastUrl("/admin/expenses/import", t("admin.expenses.import.dataUnreadable"), "error"),
    );
  }
  if (!Array.isArray(rawRows) || !rawRows.length || rawRows.length > 500) {
    redirect(toastUrl("/admin/expenses/import", t("admin.expenses.import.rowLimit"), "error"));
  }
  const parsedRows = rawRows.map((row) => importRowSchema.safeParse(row));
  if (parsedRows.some((row) => !row.success)) {
    redirect(toastUrl("/admin/expenses/import", t("admin.expenses.import.rowsInvalid"), "error"));
  }
  const values = parsedRows.map((row) => row.data!);
  const categories = await db.expenseCategory.findMany({
    where: { isActive: true, slug: { in: values.map((row) => row.categorySlug) } },
    select: { id: true, slug: true },
  });
  const categoryBySlug = new Map(categories.map((category) => [category.slug, category.id]));
  if (values.some((row) => !categoryBySlug.has(row.categorySlug))) {
    redirect(
      toastUrl("/admin/expenses/import", t("admin.expenses.import.categoryMissing"), "error"),
    );
  }

  await db.$transaction(
    values.map((row) =>
      db.expense.create({
        data: {
          title: row.title,
          categoryId: categoryBySlug.get(row.categorySlug)!,
          expenseDate: new Date(`${row.expenseDate}T00:00:00.000Z`),
          amount: row.amount,
          paymentMethod: row.paymentMethod as ExpensePaymentMethod,
          vendorName: row.vendorName || null,
          notes: row.notes || null,
          createdById: actor.id,
          updatedById: actor.id,
        },
      }),
    ),
  );
  await auditRbacChange({
    actor,
    action: "expense.imported",
    targetType: "expense_import",
    newValue: { rowCount: values.length },
  });
  revalidateExpenses();
  redirect(
    toastUrl(
      "/admin/expenses/records",
      formatText("admin.expenses.import.success", { count: String(values.length) }),
    ),
  );
}
