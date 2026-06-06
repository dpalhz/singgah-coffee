import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import Link from "next/link";
import { CalendarDays, EyeOff, ImageIcon, Images, ListOrdered, Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { RowActions } from "@/components/admin/RowActions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { t } from "@/lib/i18n";
import { deleteGalleryItem, toggleGalleryItemActive } from "./actions";
import { InfiniteGalleryGrid } from "./InfiniteGalleryGrid";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function GalleryAdminPage() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.gallery.list);
  if (denied) return denied;
  const items = await db.galleryItem.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });

  const totalItems = items.length;
  const activeItems = items.filter((item) => item.isActive).length;
  const inactiveItems = totalItems - activeItems;

  return (
    <AdminShell title={t("admin.gallery.title")}>
      <Stagger className="grid gap-4 md:grid-cols-3">
        {[
          { label: t("admin.gallery.total"), value: totalItems, icon: Images },
          { label: t("admin.gallery.active"), value: activeItems, icon: ImageIcon },
          { label: t("admin.gallery.hidden"), value: inactiveItems, icon: EyeOff },
        ].map(({ label, value, icon: Icon }) => (
          <StaggerItem key={label}>
            <div className="card flex min-h-28 items-center justify-between gap-4 p-5">
              <div>
                <p className="subtle text-xs font-black tracking-[0.18em] uppercase">{label}</p>
                <p className="mt-2 text-3xl font-black">{value}</p>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]">
                <Icon className="h-5 w-5" />
              </span>
            </div>
          </StaggerItem>
        ))}
      </Stagger>

      <Stagger className="mt-6 grid gap-6">
        <StaggerItem>
          <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <h2 className="text-xl font-black">{t("admin.gallery.listTitle")}</h2>
              <p className="subtle mt-2">{t("admin.gallery.listDescription")}</p>
            </div>
            <Button
              href="/admin/gallery/new"
              prefix={<Plus className="h-4 w-4" />}
              variant="primary"
            >
              {t("admin.gallery.add")}
            </Button>
          </div>
        </StaggerItem>

        <StaggerItem>
          {items.length ? (
            <InfiniteGalleryGrid>
              {items.map((item) => (
                <div
                  className="group relative aspect-[3/4] min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-sm transition hover:-translate-y-0.5 hover:shadow-[0_18px_44px_var(--shadow)]"
                  key={item.id}
                >
                  <Link
                    aria-label={`${t("common.detail")} ${item.title}`}
                    className="absolute inset-0 z-10"
                    href={`/admin/gallery/${item.id}`}
                  />

                  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt={item.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      src={item.imageUrl}
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/78 via-black/12 to-black/38" />

                    <div className="absolute top-2 left-2 z-20 flex flex-wrap gap-1.5">
                      <StatusBadge variant={item.isActive ? "success" : "neutral"}>
                        {item.isActive
                          ? t("admin.gallery.active")
                          : t("admin.gallery.hiddenStatus")}
                      </StatusBadge>
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2 py-1 text-xs font-black text-white backdrop-blur">
                        <ListOrdered className="h-3 w-3" />
                        {item.displayOrder}
                      </span>
                    </div>

                    <div className="absolute inset-x-0 bottom-0 z-20 p-3 text-white">
                      <p className="line-clamp-2 text-sm leading-5 font-black">{item.title}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-bold text-white/86">
                        <span className="rounded-full bg-white/16 px-2 py-1 backdrop-blur">
                          {item.category || t("admin.gallery.noCategory")}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/16 px-2 py-1 backdrop-blur">
                          <CalendarDays className="h-3 w-3" />
                          {formatDate(item.updatedAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <RowActions
                    className="absolute top-2 right-2 z-30 rounded-lg bg-black/45 backdrop-blur [&>button]:text-white [&>button]:hover:bg-white/15"
                    actions={[
                      { label: t("common.detail"), href: `/admin/gallery/${item.id}` },
                      { label: t("common.edit"), href: `/admin/gallery/${item.id}/edit` },
                      {
                        label: item.isActive ? t("admin.gallery.hide") : t("admin.gallery.enable"),
                        action: toggleGalleryItemActive.bind(null, item.id, item.isActive),
                      },
                      {
                        label: t("common.delete"),
                        action: deleteGalleryItem.bind(null, item.id),
                        variant: "danger",
                      },
                    ]}
                  />
                </div>
              ))}
            </InfiniteGalleryGrid>
          ) : (
            <div className="card grid min-h-80 place-items-center p-6 text-center">
              <div>
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]">
                  <Images className="h-5 w-5" />
                </span>
                <p className="mt-3 font-black">{t("admin.gallery.empty")}</p>
                <Button
                  className="mt-4"
                  href="/admin/gallery/new"
                  prefix={<Plus className="h-4 w-4" />}
                  variant="primary"
                >
                  {t("admin.gallery.add")}
                </Button>
              </div>
            </div>
          )}
        </StaggerItem>
      </Stagger>
    </AdminShell>
  );
}
