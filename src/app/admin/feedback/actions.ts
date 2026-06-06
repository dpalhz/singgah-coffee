"use server";

import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { requirePermission } from "@/lib/rbac";
import { saveUploadedImage } from "@/lib/upload";

function toastUrl(pathname: string, message: string, type: "success" | "error" = "success") {
  const params = new URLSearchParams({ toast: message, toastType: type });
  return `${pathname}?${params.toString()}`;
}

function parseDisplayOrder(value: FormDataEntryValue | null) {
  const parsed = Number(value || 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseRating(value: FormDataEntryValue | null) {
  const parsed = Math.round(Number(value || 5));
  if (!Number.isFinite(parsed)) return 5;
  return Math.max(1, Math.min(5, parsed));
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function uploadFeedbackAvatar(file: FormDataEntryValue | null, customerName: string) {
  if (!(file instanceof File) || !file.size) return "";
  const safeName = slugify(customerName) || "customer";
  const result = await saveUploadedImage(file, "feedback", safeName);
  return result.ok ? result.url : "";
}

function revalidateFeedback(id?: string) {
  revalidatePath("/admin/feedback");
  if (id) {
    revalidatePath(`/admin/feedback/${id}`);
    revalidatePath(`/admin/feedback/${id}/edit`);
  }
  revalidatePath("/");
}

export async function createFeedback(formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.feedback.create);
  const customerName = String(formData.get("customerName") || "").trim();
  const quote = String(formData.get("quote") || "").trim();

  if (!customerName) {
    redirect(toastUrl("/admin/feedback/new", t("admin.feedback.toast.nameRequired"), "error"));
  }
  if (!quote) {
    redirect(toastUrl("/admin/feedback/new", t("admin.feedback.toast.quoteRequired"), "error"));
  }

  const uploadedAvatarUrl = await uploadFeedbackAvatar(formData.get("avatar"), customerName);
  const avatarUrl = uploadedAvatarUrl || String(formData.get("avatarUrl") || "").trim() || null;

  const feedback = await db.customerFeedback.create({
    data: {
      customerName,
      customerRole: String(formData.get("customerRole") || "").trim() || null,
      avatarUrl,
      quote,
      rating: parseRating(formData.get("rating")),
      highlight: String(formData.get("highlight") || "").trim() || null,
      displayOrder: parseDisplayOrder(formData.get("displayOrder")),
      isFeatured: formData.has("isFeatured"),
      isActive: formData.has("isActive"),
    },
    select: { id: true },
  });

  revalidateFeedback(feedback.id);
  redirect(toastUrl("/admin/feedback", t("admin.feedback.toast.created")));
}

export async function updateFeedback(id: string, formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.feedback.edit);
  const current = await db.customerFeedback.findUnique({ where: { id }, select: { id: true } });
  if (!current) redirect("/admin/feedback");

  const customerName = String(formData.get("customerName") || "").trim();
  const quote = String(formData.get("quote") || "").trim();

  if (!customerName) {
    redirect(
      toastUrl(`/admin/feedback/${id}/edit`, t("admin.feedback.toast.nameRequired"), "error"),
    );
  }
  if (!quote) {
    redirect(
      toastUrl(`/admin/feedback/${id}/edit`, t("admin.feedback.toast.quoteRequired"), "error"),
    );
  }

  const uploadedAvatarUrl = await uploadFeedbackAvatar(formData.get("avatar"), customerName);
  const avatarUrl = uploadedAvatarUrl || String(formData.get("avatarUrl") || "").trim() || null;

  await db.customerFeedback.update({
    where: { id },
    data: {
      customerName,
      customerRole: String(formData.get("customerRole") || "").trim() || null,
      avatarUrl,
      quote,
      rating: parseRating(formData.get("rating")),
      highlight: String(formData.get("highlight") || "").trim() || null,
      displayOrder: parseDisplayOrder(formData.get("displayOrder")),
      isFeatured: formData.has("isFeatured"),
      isActive: formData.has("isActive"),
    },
  });

  revalidateFeedback(id);
  redirect(toastUrl("/admin/feedback", t("admin.feedback.toast.saved")));
}

export async function deleteFeedback(id: string) {
  await requirePermission(ADMIN_ACCESS_KEYS.feedback.delete);
  await db.customerFeedback.delete({ where: { id } });
  revalidateFeedback(id);
  redirect(toastUrl("/admin/feedback", t("admin.feedback.toast.deleted")));
}

export async function toggleFeedbackActive(id: string, _isActive?: boolean) {
  await requirePermission(ADMIN_ACCESS_KEYS.feedback.edit);
  const feedback = await db.customerFeedback.findUniqueOrThrow({
    where: { id },
    select: { isActive: true },
  });
  await db.customerFeedback.update({ where: { id }, data: { isActive: !feedback.isActive } });
  revalidateFeedback(id);
}

export async function toggleFeedbackFeatured(id: string, _isFeatured?: boolean) {
  await requirePermission(ADMIN_ACCESS_KEYS.feedback.edit);
  const feedback = await db.customerFeedback.findUniqueOrThrow({
    where: { id },
    select: { isFeatured: true },
  });
  await db.customerFeedback.update({ where: { id }, data: { isFeatured: !feedback.isFeatured } });
  revalidateFeedback(id);
}
