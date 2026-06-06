import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { updateGalleryItem } from "../../actions";
import { GalleryForm } from "../../GalleryForm";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function EditGalleryPage({ params }: { params: Promise<{ id: string }> }) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.gallery.edit);
  if (denied) return denied;
  const { id } = await params;
  const item = await db.galleryItem.findUnique({ where: { id } });

  if (!item) notFound();

  return (
    <AdminShell title={t("admin.gallery.edit")}>
      <GalleryForm
        action={updateGalleryItem.bind(null, item.id)}
        item={{
          id: item.id,
          title: item.title,
          imageUrl: item.imageUrl,
          category: item.category,
          displayOrder: item.displayOrder,
          isActive: item.isActive,
        }}
      />
    </AdminShell>
  );
}
