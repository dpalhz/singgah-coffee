"use server";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const uploadDir = path.join(process.cwd(), "public", "uploads", "menu");

function extensionFromFile(file: File) {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && fromName.length <= 5) return fromName;
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  return "jpg";
}

async function uploadMenuImage(file: FormDataEntryValue | null, name: string) {
  if (!(file instanceof File) || !file.size || !file.type.startsWith("image/")) {
    return "";
  }

  await mkdir(uploadDir, { recursive: true });

  const ext = extensionFromFile(file);
  const safeName = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const fileName = `${safeName || "menu"}-${Date.now()}-${randomUUID()}.${ext}`;
  const outputPath = path.join(uploadDir, fileName);
  const bytes = Buffer.from(await file.arrayBuffer());

  await writeFile(outputPath, bytes);

  return `/uploads/menu/${fileName}`;
}

export async function createCategory(formData: FormData) {
  await requireAdmin();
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
  await requireAdmin();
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
  await requireAdmin();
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
  await requireAdmin();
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

export async function toggleMenuItem(id: string, isAvailable: boolean) {
  await requireAdmin();
  await db.menuItem.update({ where: { id }, data: { isAvailable: !isAvailable } });
  revalidatePath("/admin/menu");
  revalidatePath("/menu");
}
