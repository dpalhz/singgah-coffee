"use server";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { requirePermission } from "@/lib/rbac";
import { saveUploadedImage } from "@/lib/upload";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function uploadMenuImage(file: FormDataEntryValue | null, name: string) {
  if (!(file instanceof File) || !file.size) return "";
  const safeName = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const result = await saveUploadedImage(file, "menu", safeName || "menu");
  return result.ok ? result.url : "";
}

export async function createCategory(formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.menu.create);
  const name = String(formData.get("name") || "");
  if (!name) return;
  await db.menuCategory.create({ data: { name, slug: name.toLowerCase().replaceAll(" ", "-") } });
  revalidatePath("/admin/menu");
  revalidatePath("/menu");
}

function menuToastUrl(message: string, type: "success" | "error" = "success") {
  const params = new URLSearchParams({
    toast: message,
    toastType: type,
  });

  return `/admin/menu?${params.toString()}`;
}

export async function deleteCategory(id: string) {
  await requirePermission(ADMIN_ACCESS_KEYS.menu.delete);
  const itemCount = await db.menuItem.count({ where: { categoryId: id } });

  if (itemCount > 0) {
    redirect(menuToastUrl(t("admin.menu.toast.categoryBlocked"), "error"));
  }

  await db.menuCategory.delete({ where: { id } });
  revalidatePath("/admin/menu");
  revalidatePath("/menu");
  redirect(menuToastUrl(t("admin.menu.toast.categoryDeleted")));
}

export async function createMenuItem(formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.menu.create);
  const name = String(formData.get("name") || "").trim();
  const uploadedImageUrl = await uploadMenuImage(formData.get("image"), name);
  const fallbackImageUrl = String(formData.get("imageUrl") || "").trim();
  const discountPercent = Math.min(
    Math.max(Number(formData.get("discountPercent") || 0) || 0, 0),
    100,
  );

  await db.menuItem.create({
    data: {
      name,
      description: String(formData.get("description") || ""),
      price: Number(formData.get("price") || 0),
      discountPercent,
      imageUrl: uploadedImageUrl || fallbackImageUrl,
      categoryId: String(formData.get("categoryId")),
      isBestSeller: formData.get("isBestSeller") === "on",
      isPromo: formData.get("isPromo") === "on" || discountPercent > 0,
    },
  });
  revalidatePath("/admin/menu");
  revalidatePath("/menu");
  redirect("/admin/menu");
}

export async function updateMenuItem(id: string, formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.menu.edit);
  const current = await db.menuItem.findUnique({ where: { id }, select: { imageUrl: true } });

  if (!current) {
    redirect("/admin/menu");
  }

  const name = String(formData.get("name") || "").trim();
  const uploadedImageUrl = await uploadMenuImage(formData.get("image"), name);
  const fallbackImageUrl = String(formData.get("imageUrl") || "").trim();
  const discountPercent = Math.min(
    Math.max(Number(formData.get("discountPercent") || 0) || 0, 0),
    100,
  );

  await db.menuItem.update({
    where: { id },
    data: {
      name,
      description: String(formData.get("description") || ""),
      price: Number(formData.get("price") || 0),
      discountPercent,
      imageUrl: uploadedImageUrl || fallbackImageUrl || current.imageUrl,
      categoryId: String(formData.get("categoryId")),
      isBestSeller: formData.get("isBestSeller") === "on",
      isPromo: formData.get("isPromo") === "on" || discountPercent > 0,
    },
  });

  revalidatePath("/admin/menu");
  revalidatePath("/menu");
  redirect(menuToastUrl(t("admin.menu.toast.saved")));
}

export async function toggleMenuItem(id: string, _isAvailable?: boolean) {
  await requirePermission(ADMIN_ACCESS_KEYS.menu.edit);
  const item = await db.menuItem.findUniqueOrThrow({
    where: { id },
    select: { isAvailable: true },
  });
  await db.menuItem.update({ where: { id }, data: { isAvailable: !item.isAvailable } });
  revalidatePath("/admin/menu");
  revalidatePath("/menu");
}
