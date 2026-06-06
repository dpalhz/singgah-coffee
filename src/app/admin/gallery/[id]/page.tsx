import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Images, ListOrdered, Pencil } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { getAdminReturnTo } from "@/lib/admin-navigation";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { t } from "@/lib/i18n";
import { deleteGalleryItem, toggleGalleryItemActive } from "../actions";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function GalleryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.gallery.detail);
  if (denied) return denied;
  const { id } = await params;
  const requestHeaders = await headers();
  const backHref = getAdminReturnTo(
    await searchParams,
    "/admin/gallery",
    requestHeaders.get("referer"),
  );
  const item = await db.galleryItem.findUnique({ where: { id } });

  if (!item) notFound();

  return (
    <AdminShell title={t("admin.gallery.detail")}>
      <div className="grid gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              href={backHref}
              prefix={<ArrowLeft className="h-4 w-4" />}
              size="sm"
              variant="ghost"
            >
              {t("common.back")}
            </Button>
            <div>
              <h1 className="text-xl font-black">{item.title}</h1>
              <p className="subtle mt-1 text-sm">{t("admin.gallery.publicPage")}</p>
            </div>
          </div>
          <StatusBadge variant={item.isActive ? "success" : "neutral"}>
            {item.isActive ? t("admin.gallery.active") : t("admin.gallery.hiddenStatus")}
          </StatusBadge>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="grid gap-4">
            <div className="card overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={item.title}
                className="aspect-[16/9] w-full object-cover"
                src={item.imageUrl}
              />
            </div>
            <div className="card p-6">
              <p className="subtle text-xs font-black tracking-[0.18em] uppercase">
                {t("admin.gallery.titleLabel")}
              </p>
              <h2 className="mt-3 text-2xl leading-tight font-black">{item.title}</h2>
              <div className="border-line mt-5 grid gap-4 border-t pt-5 sm:grid-cols-2">
                <div>
                  <p className="subtle text-xs font-black tracking-[0.18em] uppercase">
                    {t("admin.gallery.category")}
                  </p>
                  <p className="mt-2 font-bold">{item.category || t("admin.gallery.noCategory")}</p>
                </div>
                <div>
                  <p className="subtle text-xs font-black tracking-[0.18em] uppercase">
                    {t("admin.gallery.imageUrl")}
                  </p>
                  <p className="mt-2 text-sm font-bold break-all">{item.imageUrl}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid content-start gap-4">
            <div className="card p-6">
              <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                {t("admin.gallery.settings")}
              </h2>
              <div className="mt-4 grid gap-3 text-sm">
                <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface)] px-3 py-2">
                  <span className="flex items-center gap-2 font-bold">
                    <ListOrdered className="h-4 w-4 text-[var(--muted)]" />
                    {t("admin.gallery.order")}
                  </span>
                  <span className="font-black">{item.displayOrder}</span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface)] px-3 py-2">
                  <span className="flex items-center gap-2 font-bold">
                    <Images className="h-4 w-4 text-[var(--muted)]" />
                    {t("admin.gallery.status")}
                  </span>
                  <span className="font-black">
                    {item.isActive ? t("admin.gallery.active") : t("admin.gallery.hiddenStatus")}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface)] px-3 py-2">
                  <span className="flex items-center gap-2 font-bold">
                    <CalendarDays className="h-4 w-4 text-[var(--muted)]" />
                    {t("admin.gallery.updated")}
                  </span>
                  <span className="font-black">{formatDate(item.updatedAt)}</span>
                </div>
              </div>
            </div>

            <div className="card grid gap-2 p-6">
              <Button
                fullWidth
                href={`/admin/gallery/${item.id}/edit`}
                prefix={<Pencil className="h-4 w-4" />}
                variant="primary"
              >
                {t("admin.gallery.edit")}
              </Button>
              <form action={toggleGalleryItemActive.bind(null, item.id, item.isActive)}>
                <Button fullWidth type="submit" variant="secondary">
                  {item.isActive ? t("admin.gallery.hide") : t("admin.gallery.enable")}
                </Button>
              </form>
              <form action={deleteGalleryItem.bind(null, item.id)}>
                <Button fullWidth type="submit" variant="danger">
                  {t("common.delete")}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
