import { AdminTablePageSkeleton } from "@/components/admin/AdminLoadingSkeletons";
import { t } from "@/lib/i18n";

export default function Loading() {
  return <AdminTablePageSkeleton title={t("admin.reservations.title")} />;
}
