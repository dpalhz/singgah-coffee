import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgePercent, ImageIcon } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { getAdminReturnTo } from "@/lib/admin-navigation";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { formatText, t } from "@/lib/i18n";
import { getMenuPricing } from "@/lib/menu";
import { toggleMenuItem } from "../actions";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function MenuDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.menu.detail);
  if (denied) return denied;
  const { id } = await params;
  const requestHeaders = await headers();
  const backHref = getAdminReturnTo(
    await searchParams,
    "/admin/menu",
    requestHeaders.get("referer"),
  );
  const item = await db.menuItem.findUnique({
    where: { id },
    include: { category: true },
  });

  if (!item) notFound();

  const pricing = getMenuPricing(item.price, item.discountPercent);

  return (
    <AdminShell title={t("admin.menu.title")}>
      <div className="grid gap-6">
        {/* Header */}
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
              <h1 className="text-xl font-black">{item.name}</h1>
              <p className="subtle text-sm">{item.category.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge variant={item.isAvailable ? "success" : "danger"}>
              {item.isAvailable ? t("admin.menu.available") : t("admin.menu.soldOut")}
            </StatusBadge>
            {item.isBestSeller ? (
              <StatusBadge variant="accent">{t("menu.bestSeller")}</StatusBadge>
            ) : null}
            {item.isPromo ? <StatusBadge variant="success">{t("menu.promo")}</StatusBadge> : null}
          </div>
        </div>

        {/* Content */}
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Image */}
          <div className="card grid place-items-center overflow-hidden bg-[var(--surface)]">
            {item.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt={item.name}
                className="aspect-square w-full object-cover"
                src={item.imageUrl}
              />
            ) : (
              <div className="flex aspect-square w-full flex-col items-center justify-center gap-3 text-[var(--muted)]">
                <ImageIcon className="h-12 w-12" />
                <p className="text-sm">Belum ada gambar</p>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="grid gap-4">
            <div className="card p-6">
              <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                Harga
              </h2>
              <div className="mt-3">
                {pricing.discount ? (
                  <div className="grid gap-2">
                    <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--danger)_12%,var(--card))] px-3 py-1.5 text-sm font-black text-[var(--danger-ink)]">
                      <BadgePercent className="h-4 w-4" />
                      Diskon {pricing.discount}%
                    </div>
                    <p className="text-2xl font-black text-[var(--danger-ink)]">
                      {formatPrice(String(pricing.finalPrice))}
                    </p>
                    <p className="subtle text-sm line-through">
                      {formatPrice(item.price.toString())}
                    </p>
                  </div>
                ) : (
                  <p className="text-2xl font-black">{formatPrice(item.price.toString())}</p>
                )}
              </div>
            </div>

            {item.description ? (
              <div className="card p-6">
                <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                  Deskripsi
                </h2>
                <p className="mt-3 text-sm leading-relaxed">{item.description}</p>
              </div>
            ) : null}

            <div className="card p-6">
              <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                Info
              </h2>
              <div className="mt-3 grid gap-2 text-sm">
                <p>
                  <span className="text-[var(--muted)]">Kategori: </span>
                  {item.category.name}
                </p>
                <p>
                  <span className="text-[var(--muted)]">Dibuat: </span>
                  {item.createdAt.toLocaleDateString("id-ID")}
                </p>
                <p>
                  <span className="text-[var(--muted)]">Diperbarui: </span>
                  {item.updatedAt.toLocaleDateString("id-ID")}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="card flex flex-wrap items-center gap-3 p-5">
          <Button href={`/admin/menu/${item.id}/edit`} size="sm" variant="primary">
            {t("admin.menu.edit")}
          </Button>
          <form action={toggleMenuItem.bind(null, item.id, item.isAvailable)}>
            <Button size="sm" type="submit" variant="secondary">
              {item.isAvailable ? "Tandai Habis" : "Tandai Tersedia"}
            </Button>
          </form>
        </div>
      </div>
    </AdminShell>
  );
}
