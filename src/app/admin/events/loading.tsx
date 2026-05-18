import { AdminCrudSkeleton } from "@/components/admin/AdminLoadingSkeletons";
import { t } from "@/lib/i18n";

export default function Loading() {
  return <AdminCrudSkeleton title={t("admin.events.title")} />;
}
