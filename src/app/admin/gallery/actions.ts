"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";

const uploadDir = path.join(process.cwd(), "public", "uploads", "gallery");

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

function extensionFromFile(file: File) {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && fromName.length <= 5) return fromName;
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  return "jpg";
}

async function uploadGalleryImage(file: FormDataEntryValue | null, title: string) {
  if (!(file instanceof File) || !file.size || !file.type.startsWith("image/")) return "";

  await mkdir(uploadDir, { recursive: true });

  const ext = extensionFromFile(file);
  const safeName = slugify(title) || "gallery";
  const fileName = `${safeName}-${Date.now()}-${randomUUID()}.${ext}`;
  const outputPath = path.join(uploadDir, fileName);
  const bytes = Buffer.from(await file.arrayBuffer());

  await writeFile(outputPath, bytes);

  return `/uploads/gallery/${fileName}`;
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
  await requireAdmin();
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
  await requireAdmin();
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
  await requireAdmin();
  await db.galleryItem.delete({ where: { id } });
  revalidateGallery(id);
  redirect(toastUrl("/admin/gallery", t("admin.gallery.toast.deleted")));
}

export async function toggleGalleryItemActive(id: string, isActive: boolean) {
  await requireAdmin();
  await db.galleryItem.update({ where: { id }, data: { isActive: !isActive } });
  revalidateGallery(id);
}
