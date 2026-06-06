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

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function uploadGalleryImage(file: FormDataEntryValue | null, title: string) {
  if (!(file instanceof File) || !file.size) return "";
  const safeName = slugify(title) || "gallery";
  const result = await saveUploadedImage(file, "gallery", safeName);
  return result.ok ? result.url : "";
}

function parseDisplayOrder(value: FormDataEntryValue | null) {
  const parsed = Number(value || 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function revalidateGallery(id?: string) {
  revalidatePath("/admin/gallery");
  if (id) {
    revalidatePath(`/admin/gallery/${id}`);
    revalidatePath(`/admin/gallery/${id}/edit`);
  }
  revalidatePath("/gallery");
}

export async function createGalleryItem(formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.gallery.create);
  const title = String(formData.get("title") || "").trim();
  if (!title) {
    redirect(toastUrl("/admin/gallery/new", t("admin.gallery.toast.titleRequired"), "error"));
  }

  const uploadedImageUrl = await uploadGalleryImage(formData.get("image"), title);
  const fallbackImageUrl = String(formData.get("imageUrl") || "").trim();
  const imageUrl = uploadedImageUrl || fallbackImageUrl;

  if (!imageUrl) {
    redirect(toastUrl("/admin/gallery/new", t("admin.gallery.toast.imageRequired"), "error"));
  }

  const item = await db.galleryItem.create({
    data: {
      title,
      imageUrl,
      category: String(formData.get("category") || "").trim() || null,
      displayOrder: parseDisplayOrder(formData.get("displayOrder")),
      isActive: formData.has("isActive"),
    },
    select: { id: true },
  });

  revalidateGallery(item.id);
  redirect(toastUrl("/admin/gallery", t("admin.gallery.toast.created")));
}

export async function updateGalleryItem(id: string, formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.gallery.edit);
  const current = await db.galleryItem.findUnique({
    where: { id },
    select: { imageUrl: true },
  });
  if (!current) redirect("/admin/gallery");

  const title = String(formData.get("title") || "").trim();
  if (!title) {
    redirect(
      toastUrl(`/admin/gallery/${id}/edit`, t("admin.gallery.toast.titleRequired"), "error"),
    );
  }

  const uploadedImageUrl = await uploadGalleryImage(formData.get("image"), title);
  const fallbackImageUrl = String(formData.get("imageUrl") || "").trim();
  const imageUrl = uploadedImageUrl || fallbackImageUrl || current.imageUrl;

  if (!imageUrl) {
    redirect(
      toastUrl(`/admin/gallery/${id}/edit`, t("admin.gallery.toast.imageRequired"), "error"),
    );
  }

  await db.galleryItem.update({
    where: { id },
    data: {
      title,
      imageUrl,
      category: String(formData.get("category") || "").trim() || null,
      displayOrder: parseDisplayOrder(formData.get("displayOrder")),
      isActive: formData.has("isActive"),
    },
  });

  revalidateGallery(id);
  redirect(toastUrl("/admin/gallery", t("admin.gallery.toast.saved")));
}

export async function deleteGalleryItem(id: string) {
  await requirePermission(ADMIN_ACCESS_KEYS.gallery.delete);
  await db.galleryItem.delete({ where: { id } });
  revalidateGallery(id);
  redirect(toastUrl("/admin/gallery", t("admin.gallery.toast.deleted")));
}

export async function toggleGalleryItemActive(id: string, _isActive?: boolean) {
  await requirePermission(ADMIN_ACCESS_KEYS.gallery.edit);
  const item = await db.galleryItem.findUniqueOrThrow({
    where: { id },
    select: { isActive: true },
  });
  await db.galleryItem.update({ where: { id }, data: { isActive: !item.isActive } });
  revalidateGallery(id);
}
