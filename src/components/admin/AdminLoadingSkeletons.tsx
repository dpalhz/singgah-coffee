import { Skeleton } from "@/components/ui/Skeleton";
import { t } from "@/lib/i18n";
import { AdminShell } from "./AdminShell";

export function AdminDashboardSkeleton() {
  return (
    <AdminShell title={t("admin.dashboard.title")}>
      <div className="grid gap-5 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="card p-6">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="mt-3 h-12 w-20" />
          </div>
        ))}
      </div>
    </AdminShell>
  );
}

export function AdminCrudSkeleton({ title }: { title: string }) {
  return (
    <AdminShell title={title}>
      <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
        <div className="card grid gap-3 p-6">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-12" />
          <Skeleton className="h-24" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12 w-36" />
        </div>
        <AdminTableSkeleton />
      </div>
    </AdminShell>
  );
}

export function AdminTablePageSkeleton({ title }: { title: string }) {
  return (
    <AdminShell title={title}>
      <AdminTableSkeleton />
    </AdminShell>
  );
}

export function AdminSettingsSkeleton() {
  return (
    <AdminShell title={t("admin.settings.title")}>
      <div className="card grid max-w-2xl gap-4 p-6">
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-12" />
        <Skeleton className="h-12 w-48" />
      </div>
    </AdminShell>
  );
}

function AdminTableSkeleton() {
  return (
    <div className="card overflow-x-auto">
      <div className="min-w-[720px]">
        <div className="border-line bg-card/70 grid grid-cols-4 gap-4 border-b p-4">
          <Skeleton className="h-4" />
          <Skeleton className="h-4" />
          <Skeleton className="h-4" />
          <Skeleton className="h-4" />
        </div>
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="border-line grid grid-cols-4 gap-4 border-b p-4">
            <Skeleton className="h-5" />
            <Skeleton className="h-5" />
            <Skeleton className="h-5" />
            <Skeleton className="h-9 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}
