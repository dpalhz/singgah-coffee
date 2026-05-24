import {
  AdminActionHeaderSkeleton,
  AdminStatsCardsSkeleton,
} from "@/components/admin/AdminLoadingSkeletons";
import { AdminShell } from "@/components/admin/AdminShell";
import { Skeleton } from "@/components/ui/Skeleton";
import { t } from "@/lib/i18n";

export default function Loading() {
  return (
    <AdminShell title={t("admin.gallery.title")}>
      <AdminStatsCardsSkeleton count={3} className="grid gap-4 md:grid-cols-3" />
      <div className="mt-6 grid gap-6">
        <AdminActionHeaderSkeleton />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 xl:grid-cols-4 2xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, index) => (
            <Skeleton className="aspect-[3/4] rounded-xl" key={index} />
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
