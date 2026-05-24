"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { PUBLIC_PANEL_DEFINITIONS, savePublicPanels } from "@/lib/public-panels";

function panelToastUrl(message: string, type: "success" | "error" = "success") {
  const params = new URLSearchParams({ toast: message, toastType: type });
  return `/admin/panels?${params.toString()}`;
}

export async function updatePublicPanels(formData: FormData) {
  await requireAdmin();
  const saved = await savePublicPanels(formData);

  revalidatePath("/", "layout");
  PUBLIC_PANEL_DEFINITIONS.forEach((panel) => revalidatePath(panel.href));
  revalidatePath("/events/[slug]", "page");
  revalidatePath("/admin/panels");
  revalidatePath("/admin/settings");

  redirect(
    panelToastUrl(
      saved ? t("admin.panels.toast.saved") : t("admin.panels.toast.migrationRequired"),
      saved ? "success" : "error",
    ),
  );
}
