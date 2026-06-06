"use server";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { requirePermission } from "@/lib/rbac";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function optionalString(formData: FormData, key: string) {
  const value = String(formData.get(key) || "").trim();
  return value.length ? value : null;
}

function requiredString(formData: FormData, key: string, fallback: string) {
  return optionalString(formData, key) ?? fallback;
}

function numberValue(formData: FormData, key: string, fallback = 0) {
  const value = Number(String(formData.get(key) || "").trim());
  return Number.isFinite(value) ? Math.trunc(value) : fallback;
}

function settingsToastUrl(message: string, type: "success" | "error" = "success") {
  const params = new URLSearchParams({ toast: message, toastType: type });
  return `/admin/settings?${params.toString()}`;
}

function siteData(formData: FormData) {
  return {
    siteName: String(formData.get("siteName") || ""),
    seoTitle: optionalString(formData, "seoTitle"),
    seoDescription: optionalString(formData, "seoDescription"),
    footerText: optionalString(formData, "footerText"),
    defaultWhatsapp: optionalString(formData, "defaultWhatsapp"),
  };
}

function contactData(formData: FormData) {
  return {
    email: optionalString(formData, "contactEmail"),
    whatsapp: optionalString(formData, "contactWhatsapp"),
    address: optionalString(formData, "address"),
    googleMapsUrl: optionalString(formData, "googleMapsUrl"),
    openingHours: optionalString(formData, "openingHours"),
  };
}

function mapData(formData: FormData) {
  return {
    title: String(formData.get("mapTitle") || t("map.title")),
    description: optionalString(formData, "mapDescription"),
    embedUrl: optionalString(formData, "mapEmbedUrl"),
    thumbnailUrl: optionalString(formData, "mapThumbnailUrl"),
    isActive: true,
  };
}

function adminContactOperations(formData: FormData) {
  const keys = Array.from(
    new Set(formData.getAll("adminContactKey").map((value) => String(value))),
  );

  return keys.flatMap((key) => {
    const prefix = `adminContact.${key}`;
    const name = optionalString(formData, `${prefix}.name`);
    const role = optionalString(formData, `${prefix}.role`);
    const whatsapp = optionalString(formData, `${prefix}.whatsapp`);
    const email = optionalString(formData, `${prefix}.email`);
    const displayOrder = numberValue(formData, `${prefix}.displayOrder`);
    const isActive = formData.get(`${prefix}.isActive`) === "on";
    const shouldDelete = formData.get(`${prefix}.delete`) === "on";
    const isNew = key === "new";

    if (isNew && !name && !role && !whatsapp && !email) {
      return [];
    }

    if (!isNew && shouldDelete) {
      return [db.adminContact.delete({ where: { id: key } })];
    }

    const data = {
      email,
      whatsapp,
      displayOrder,
      isActive,
      name: requiredString(formData, `${prefix}.name`, "Admin"),
      role: requiredString(formData, `${prefix}.role`, "Admin"),
    };

    return [
      isNew
        ? db.adminContact.create({ data })
        : db.adminContact.update({ where: { id: key }, data }),
    ];
  });
}

export async function updateSiteSettings(formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.settings.edit);
  const existingSite = await db.siteSetting.findFirst();
  const data = siteData(formData);

  await (existingSite
    ? db.siteSetting.update({ where: { id: existingSite.id }, data })
    : db.siteSetting.create({ data }));

  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");

  redirect(settingsToastUrl(t("admin.settings.toast.siteSaved")));
}

export async function updateContactSettings(formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.settings.edit);
  const existingContact = await db.contactInfo.findFirst();
  const data = contactData(formData);

  await (existingContact
    ? db.contactInfo.update({ where: { id: existingContact.id }, data })
    : db.contactInfo.create({ data }));

  revalidatePath("/");
  revalidatePath("/contact");
  revalidatePath("/admin/settings");

  redirect(settingsToastUrl(t("admin.settings.toast.contactSaved")));
}

export async function updateAdminContactsSettings(formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.settings.edit);

  await Promise.all(adminContactOperations(formData));

  revalidatePath("/contact");
  revalidatePath("/admin/settings");

  redirect(settingsToastUrl(t("admin.settings.toast.adminContactsSaved")));
}

export async function updateMapSettings(formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.settings.edit);
  const existingMap = await db.mapEmbed.findFirst();
  const data = mapData(formData);

  await (existingMap
    ? db.mapEmbed.update({ where: { id: existingMap.id }, data })
    : db.mapEmbed.create({ data }));

  revalidatePath("/map");
  revalidatePath("/admin/settings");

  redirect(settingsToastUrl(t("admin.settings.toast.mapSaved")));
}
