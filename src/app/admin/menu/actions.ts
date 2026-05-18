"use server";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createCategory(formData: FormData) {
  const name = String(formData.get("name") || "");
  if (!name) return;
  await db.menuCategory.create({ data: { name, slug: name.toLowerCase().replaceAll(" ", "-") } });
  revalidatePath("/admin/menu");
  revalidatePath("/menu");
}
export async function createMenuItem(formData: FormData) {
  await db.menuItem.create({
    data: {
      name: String(formData.get("name")),
      description: String(formData.get("description") || ""),
      price: Number(formData.get("price") || 0),
      imageUrl: String(formData.get("imageUrl") || ""),
      categoryId: String(formData.get("categoryId")),
      isBestSeller: formData.get("isBestSeller") === "on",
      isPromo: formData.get("isPromo") === "on",
    },
  });
  revalidatePath("/admin/menu");
  revalidatePath("/menu");
}
export async function toggleMenuItem(id: string, isAvailable: boolean) {
  await db.menuItem.update({ where: { id }, data: { isAvailable: !isAvailable } });
  revalidatePath("/admin/menu");
  revalidatePath("/menu");
}
