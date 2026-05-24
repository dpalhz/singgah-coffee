"use server";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { PUBLIC_PANEL_DEFINITIONS, savePublicPanels } from "@/lib/public-panels";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function optionalString(formData: FormData, key: string) {
  const value = String(formData.get(key) || "").trim();
  return value.length ? value : null;
}

function settingsToastUrl(message: string, type: "success" | "error" = "success") {
  const params = new URLSearchParams({ toast: message, toastType: type });
  return `/admin/settings?${params.toString()}`;
}

export async function updateSettings(formData: FormData) {
  await requireAdmin();
  const [existingSite, existingContact, existingMap] = await Promise.all([
    db.siteSetting.findFirst(),
    db.contactInfo.findFirst(),
    db.mapEmbed.findFirst(),
  ]);

  const siteData = {
    siteName: String(formData.get("siteName") || ""),
    seoTitle: optionalString(formData, "seoTitle"),
    seoDescription: optionalString(formData, "seoDescription"),
    footerText: optionalString(formData, "footerText"),
    defaultWhatsapp: optionalString(formData, "defaultWhatsapp"),
  };

  const contactData = {
    email: optionalString(formData, "contactEmail"),
    whatsapp: optionalString(formData, "contactWhatsapp"),
    address: optionalString(formData, "address"),
    googleMapsUrl: optionalString(formData, "googleMapsUrl"),
    openingHours: optionalString(formData, "openingHours"),
  };

  const mapData = {
    title: String(formData.get("mapTitle") || t("map.title")),
    description: optionalString(formData, "mapDescription"),
    embedUrl: optionalString(formData, "mapEmbedUrl"),
    thumbnailUrl: optionalString(formData, "mapThumbnailUrl"),
    isActive: true,
  };

  await Promise.all([
    existingSite
      ? db.siteSetting.update({ where: { id: existingSite.id }, data: siteData })
      : db.siteSetting.create({ data: siteData }),
    existingContact
      ? db.contactInfo.update({ where: { id: existingContact.id }, data: contactData })
      : db.contactInfo.create({ data: contactData }),
    existingMap
      ? db.mapEmbed.update({ where: { id: existingMap.id }, data: mapData })
      : db.mapEmbed.create({ data: mapData }),
  ]);

  const panelsSaved = await savePublicPanels(formData);

  revalidatePath("/", "layout");
  PUBLIC_PANEL_DEFINITIONS.forEach((panel) => revalidatePath(panel.href));
  revalidatePath("/events/[slug]", "page");
  revalidatePath("/contact");
  revalidatePath("/map");
  revalidatePath("/admin/panels");
  revalidatePath("/admin/settings");

  redirect(
    settingsToastUrl(
      panelsSaved
        ? t("admin.settings.toast.saved")
        : t("admin.settings.toast.panelMigrationRequired"),
      panelsSaved ? "success" : "error",
    ),
  );
}
