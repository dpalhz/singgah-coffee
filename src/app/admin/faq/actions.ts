"use server";

import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { requirePermission } from "@/lib/rbac";

function toastUrl(pathname: string, message: string, type: "success" | "error" = "success") {
  const params = new URLSearchParams({ toast: message, toastType: type });
  return `${pathname}?${params.toString()}`;
}

function parseDisplayOrder(value: FormDataEntryValue | null) {
  const parsed = Number(value || 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function revalidateFaq(id?: string) {
  revalidatePath("/admin/faq");
  if (id) {
    revalidatePath(`/admin/faq/${id}`);
    revalidatePath(`/admin/faq/${id}/edit`);
  }
  revalidatePath("/faq");
}

export async function createFaq(formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.faq.create);
  const question = String(formData.get("question") || "").trim();
  const answer = String(formData.get("answer") || "").trim();

  if (!question)
    redirect(toastUrl("/admin/faq/new", t("admin.faq.toast.questionRequired"), "error"));
  if (!answer) redirect(toastUrl("/admin/faq/new", t("admin.faq.toast.answerRequired"), "error"));

  const faq = await db.faq.create({
    data: {
      question,
      answer,
      displayOrder: parseDisplayOrder(formData.get("displayOrder")),
      isActive: formData.has("isActive"),
    },
    select: { id: true },
  });

  revalidateFaq(faq.id);
  redirect(toastUrl("/admin/faq", t("admin.faq.toast.created")));
}

export async function updateFaq(id: string, formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.faq.edit);
  const current = await db.faq.findUnique({ where: { id }, select: { id: true } });
  if (!current) redirect("/admin/faq");

  const question = String(formData.get("question") || "").trim();
  const answer = String(formData.get("answer") || "").trim();

  if (!question) {
    redirect(toastUrl(`/admin/faq/${id}/edit`, t("admin.faq.toast.questionRequired"), "error"));
  }
  if (!answer) {
    redirect(toastUrl(`/admin/faq/${id}/edit`, t("admin.faq.toast.answerRequired"), "error"));
  }

  await db.faq.update({
    where: { id },
    data: {
      question,
      answer,
      displayOrder: parseDisplayOrder(formData.get("displayOrder")),
      isActive: formData.has("isActive"),
    },
  });

  revalidateFaq(id);
  redirect(toastUrl("/admin/faq", t("admin.faq.toast.saved")));
}

export async function deleteFaq(id: string) {
  await requirePermission(ADMIN_ACCESS_KEYS.faq.delete);
  await db.faq.delete({ where: { id } });
  revalidateFaq(id);
  redirect(toastUrl("/admin/faq", t("admin.faq.toast.deleted")));
}

export async function toggleFaqActive(id: string, _isActive?: boolean) {
  await requirePermission(ADMIN_ACCESS_KEYS.faq.edit);
  const faq = await db.faq.findUniqueOrThrow({ where: { id }, select: { isActive: true } });
  await db.faq.update({ where: { id }, data: { isActive: !faq.isActive } });
  revalidateFaq(id);
}
