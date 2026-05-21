import { Skeleton } from "@/components/ui/Skeleton";
import { t } from "@/lib/i18n";
import { AdminShell } from "./AdminShell";

export function AdminDashboardSkeleton() {
  return (
    <AdminShell title={t("admin.dashboard.title")}>
      <div className="grid gap-6">
        <div className="card p-6">
          <Skeleton className="h-4 w-44" />
          <Skeleton className="mt-4 h-10 max-w-2xl" />
          <Skeleton className="mt-3 h-5 max-w-3xl" />
          <div className="mt-5 flex gap-2">
            <Skeleton className="h-9 w-28" />
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-9 w-36" />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="card min-h-36 p-5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-8 h-10 w-16" />
              <Skeleton className="mt-3 h-4 w-24" />
            </div>
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
          <div className="card p-5">
            <Skeleton className="h-5 w-52" />
            <div className="mt-5 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton className="h-72" key={index} />
              ))}
            </div>
          </div>
          <div className="grid gap-6">
            <Skeleton className="h-80" />
            <Skeleton className="h-80" />
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.25fr_.75fr]">
          <Skeleton className="h-96" />
          <div className="grid gap-6">
            <Skeleton className="h-72" />
            <Skeleton className="h-72" />
          </div>
        </div>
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
