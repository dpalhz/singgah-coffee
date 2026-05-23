import { AdminFormPageSkeleton } from "@/components/admin/AdminLoadingSkeletons";
import { t } from "@/lib/i18n";

export default function Loading() {
  return <AdminFormPageSkeleton title={t("admin.gallery.edit")} />;
}
