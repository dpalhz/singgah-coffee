import { AdminStatsTableSkeleton } from "@/components/admin/AdminLoadingSkeletons";
import { t } from "@/lib/i18n";

export default function Loading() {
  return <AdminStatsTableSkeleton title={t("admin.faq.title")} />;
}
