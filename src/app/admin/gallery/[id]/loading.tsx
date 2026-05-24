import { AdminDetailPageSkeleton } from "@/components/admin/AdminLoadingSkeletons";
import { t } from "@/lib/i18n";

export default function Loading() {
  return <AdminDetailPageSkeleton title={t("admin.gallery.detail")} />;
}
