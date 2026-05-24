import { Skeleton } from "@/components/ui/Skeleton";
import { t } from "@/lib/i18n";
import { AdminShell } from "./AdminShell";

export function AdminPageIntroSkeleton() {
  return (
    <div className="card p-6">
      <Skeleton className="h-4 w-44" />
      <Skeleton className="mt-4 h-10 max-w-2xl" />
      <Skeleton className="mt-3 h-5 max-w-3xl" />
      <div className="mt-5 flex flex-wrap gap-2">
        <Skeleton className="h-9 w-28" />
        <Skeleton className="h-9 w-32" />
        <Skeleton className="h-9 w-36" />
      </div>
    </div>
  );
}

export function AdminStatsCardsSkeleton({
  count = 4,
  className = "grid gap-4 md:grid-cols-2 xl:grid-cols-4",
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="card min-h-28 p-5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-5 h-9 w-14" />
          <Skeleton className="mt-3 h-4 w-24" />
        </div>
      ))}
    </div>
  );
}

export function AdminActionHeaderSkeleton() {
  return (
    <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
      <div>
        <Skeleton className="h-6 w-44" />
        <Skeleton className="mt-3 h-4 w-72 max-w-full" />
      </div>
      <Skeleton className="h-11 w-36" />
    </div>
  );
}

export function AdminFilterSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <div className="card grid gap-4 p-4 md:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: fields }).map((_, index) => (
        <div key={index} className="grid gap-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-11" />
        </div>
      ))}
    </div>
  );
}

export function AdminFormCardSkeleton() {
  return (
    <div className="card grid gap-3 p-6">
      <Skeleton className="h-7 w-44" />
      <Skeleton className="h-12" />
      <Skeleton className="h-24" />
      <Skeleton className="h-12" />
      <Skeleton className="h-12" />
      <Skeleton className="h-12 w-36" />
    </div>
  );
}

export function AdminDetailSkeleton() {
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-7 w-52" />
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-8 w-28" />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="grid gap-4 lg:col-span-2">
          <Skeleton className="card aspect-[21/9] rounded-xl" />
          <div className="card grid gap-3 p-6">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <div className="card grid gap-3 p-6">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        </div>
        <div className="grid h-fit gap-4">
          <div className="card grid gap-3 p-6">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-4 w-36" />
          </div>
          <div className="card grid gap-3 p-6">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminSettingsFormSkeleton() {
  return (
    <div className="card grid max-w-2xl gap-4 p-6">
      <Skeleton className="h-12" />
      <Skeleton className="h-12" />
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
      <Skeleton className="h-12" />
      <Skeleton className="h-12 w-48" />
    </div>
  );
}

export function AdminLoginCardSkeleton() {
  return (
    <div className="card w-full max-w-md p-8">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-4 h-10 w-48" />
      <div className="mt-8 grid gap-4">
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
      </div>
    </div>
  );
}

export function AdminListTableSectionSkeleton({ filterFields = 4 }: { filterFields?: number }) {
  return (
    <div className="grid gap-6">
      <AdminFilterSkeleton fields={filterFields} />
      <div>
        <Skeleton className="mb-3 h-4 w-44" />
        <AdminTableSkeleton />
      </div>
    </div>
  );
}

export function AdminEventsSkeleton() {
  return (
    <AdminShell title={t("admin.events.manage")}>
      <div className="grid gap-6">
        <AdminActionHeaderSkeleton />
        <AdminListTableSectionSkeleton filterFields={4} />
      </div>
    </AdminShell>
  );
}

export function AdminMenuSkeleton() {
  return (
    <AdminShell title={t("admin.menu.title")}>
      <AdminStatsCardsSkeleton count={4} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" />
      <div className="mt-6 grid gap-6">
        <AdminActionHeaderSkeleton />
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-28 rounded-full" />
          ))}
        </div>
        <AdminListTableSectionSkeleton filterFields={4} />
      </div>
    </AdminShell>
  );
}

export function AdminLiveMusicSkeleton() {
  return (
    <AdminShell title={t("admin.music.title")}>
      <AdminStatsCardsSkeleton count={4} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" />
      <div className="mt-6 grid gap-6">
        <AdminActionHeaderSkeleton />
        <AdminListTableSectionSkeleton filterFields={4} />
      </div>
    </AdminShell>
  );
}

export function AdminReservationsSkeleton() {
  return (
    <AdminShell title={t("admin.reservations.title")}>
      <AdminStatsCardsSkeleton count={4} className="grid gap-4 md:grid-cols-4" />
      <div className="mt-6 grid gap-6">
        <AdminActionHeaderSkeleton />
        <AdminListTableSectionSkeleton filterFields={5} />
      </div>
    </AdminShell>
  );
}

export function AdminFormPageSkeleton({ title }: { title: string }) {
  return (
    <AdminShell title={title}>
      <AdminFormCardSkeleton />
    </AdminShell>
  );
}

export function AdminDetailPageSkeleton({ title }: { title: string }) {
  return (
    <AdminShell title={title}>
      <AdminDetailSkeleton />
    </AdminShell>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <AdminShell title={t("admin.dashboard.title")}>
      <div className="grid gap-6">
        <AdminPageIntroSkeleton />
        <AdminStatsCardsSkeleton count={6} className="grid gap-4 md:grid-cols-2 xl:grid-cols-6" />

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
        <AdminFormCardSkeleton />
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

export function AdminStatsTableSkeleton({ title }: { title: string }) {
  return (
    <AdminShell title={title}>
      <AdminStatsCardsSkeleton count={3} className="grid gap-4 md:grid-cols-3" />
      <div className="mt-6 grid gap-6">
        <AdminActionHeaderSkeleton />
        <AdminTableSkeleton />
      </div>
    </AdminShell>
  );
}

export function AdminRoomsSkeleton() {
  return (
    <AdminShell title="Manajemen Ruangan">
      <AdminStatsCardsSkeleton count={3} className="grid gap-4 md:grid-cols-3" />
      <div className="mt-6 grid gap-6">
        <AdminActionHeaderSkeleton />
        <AdminTableSkeleton />
      </div>
    </AdminShell>
  );
}

export function AdminSettingsSkeleton() {
  return (
    <AdminShell title={t("admin.settings.title")}>
      <AdminSettingsFormSkeleton />
    </AdminShell>
  );
}

export function AdminLoginSkeleton() {
  return (
    <main className="bg-page grid min-h-screen place-items-center p-5">
      <AdminLoginCardSkeleton />
    </main>
  );
}

export function AdminTableSkeleton() {
  return (
    <div className="admin-table-card card overflow-x-auto">
      <div className="admin-table-skeleton-grid min-w-[720px]">
        <div className="admin-table-skeleton-head border-line bg-card/70 grid grid-cols-4 gap-4 border-b p-4">
          <Skeleton className="h-4" />
          <Skeleton className="h-4" />
          <Skeleton className="h-4" />
          <Skeleton className="h-4" />
        </div>
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="admin-table-skeleton-row border-line grid grid-cols-4 gap-4 border-b p-4"
          >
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
