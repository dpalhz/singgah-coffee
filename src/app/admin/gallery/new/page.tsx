import { AdminShell } from "@/components/admin/AdminShell";
import { t } from "@/lib/i18n";
import { createGalleryItem } from "../actions";
import { GalleryForm } from "../GalleryForm";

export default function NewGalleryPage() {
  return (
    <AdminShell title={t("admin.gallery.add")}>
      <GalleryForm action={createGalleryItem} />
    </AdminShell>
  );
}
