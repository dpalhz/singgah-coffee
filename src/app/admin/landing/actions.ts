"use server";

import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { t } from "@/lib/i18n";
import {
  reorderLandingWidgets,
  saveLandingWidgets,
  setLandingWidgetTemplate,
  setLandingWidgetVisibility,
  type LandingWidgetTemplateKey,
  type LandingWidgetKey,
} from "@/lib/landing-widgets";
import { requirePermission } from "@/lib/rbac";

function landingToastUrl(message: string, type: "success" | "error" = "success") {
  const params = new URLSearchParams({ toast: message, toastType: type });
  return `/admin/landing?${params.toString()}`;
}

export async function updateLandingWidgets(formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.landing.edit);
  const saved = await saveLandingWidgets(formData);

  revalidatePath("/");
  revalidatePath("/admin/landing");

  redirect(
    landingToastUrl(
      saved ? t("admin.landing.toast.saved") : t("admin.landing.toast.migrationRequired"),
      saved ? "success" : "error",
    ),
  );
}

export async function toggleLandingWidgetVisibility(
  widgetKey: LandingWidgetKey,
  isEnabled: boolean,
) {
  await requirePermission(ADMIN_ACCESS_KEYS.landing.edit);
  const saved = await setLandingWidgetVisibility(widgetKey, isEnabled);

  revalidatePath("/");
  revalidatePath("/admin/landing");

  if (!saved) {
    throw new Error(t("admin.landing.toast.migrationRequired"));
  }
}

export async function updateLandingWidgetOrder(widgetKeys: LandingWidgetKey[]) {
  await requirePermission(ADMIN_ACCESS_KEYS.landing.edit);
  const saved = await reorderLandingWidgets(widgetKeys);

  revalidatePath("/");
  revalidatePath("/admin/landing");

  if (!saved) {
    throw new Error(t("admin.landing.toast.migrationRequired"));
  }
}

export async function updateLandingWidgetTemplate(
  widgetKey: LandingWidgetKey,
  templateKey: LandingWidgetTemplateKey,
) {
  await requirePermission(ADMIN_ACCESS_KEYS.landing.edit);
  const saved = await setLandingWidgetTemplate(widgetKey, templateKey);

  revalidatePath("/");
  revalidatePath("/admin/landing");

  if (!saved) {
    throw new Error(t("admin.landing.toast.migrationRequired"));
  }
}
