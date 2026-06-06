import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { AdminShell } from "@/components/admin/AdminShell";
import { t } from "@/lib/i18n";
import { createGalleryItem } from "../actions";
import { GalleryForm } from "../GalleryForm";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function NewGalleryPage() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.gallery.create);
  if (denied) return denied;

  return (
    <AdminShell title={t("admin.gallery.add")}>
      <GalleryForm action={createGalleryItem} />
    </AdminShell>
  );
}
