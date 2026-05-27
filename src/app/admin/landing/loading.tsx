import { AdminShell } from "@/components/admin/AdminShell";
import {
  AdminActionHeaderSkeleton,
  AdminStatsCardsSkeleton,
} from "@/components/admin/AdminLoadingSkeletons";
import { Skeleton } from "@/components/ui/Skeleton";
import { t } from "@/lib/i18n";

export default function Loading() {
  return (
    <AdminShell title={t("admin.landing.title")}>
      <AdminStatsCardsSkeleton count={3} className="grid gap-4 md:grid-cols-3" />
      <div className="mt-6 grid gap-6">
        <AdminActionHeaderSkeleton />
        <div className="grid gap-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div className="card grid gap-4 p-5" key={index}>
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-72 max-w-full" />
              <Skeleton className="h-36" />
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
