import type { Prisma } from "@prisma/client";
import {
  BadgePercent,
  ChevronLeft,
  ChevronRight,
  Coffee,
  ImageIcon,
  Layers3,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { MenuFilters } from "@/components/admin/MenuFilters";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { Table, TBody, Td, THead, Th, Tr } from "@/components/ui/Table";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { formatText, t } from "@/lib/i18n";
import { getMenuPricing } from "@/lib/menu";
import { createCategory, deleteCategory, toggleMenuItem } from "./actions";

const PAGE_SIZE = 9;

function getValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function getValues(value: string | string[] | undefined) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function buildPageHref(page: number, filters: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (!value || (Array.isArray(value) && !value.length)) return;
    if (Array.isArray(value)) {
      value.forEach((item) => params.append(key, item));
      return;
    }
    params.set(key, value);
  });

  params.set("page", String(page));
  return `/admin/menu?${params.toString()}`;
}

function availabilityBadgeClass(isAvailable: boolean) {
  return isAvailable
    ? "bg-[color-mix(in_srgb,#15803d_12%,white)] text-[#166534]"
    : "bg-[color-mix(in_srgb,#dc2626_12%,white)] text-[#991b1b]";
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = getValue(params.q)?.trim() || "";
  const categoryIds = getValues(params.category).filter(Boolean);
  const availability = getValues(params.availability).filter(Boolean);
  const tags = getValues(params.tag).filter(Boolean);
  const view = getValue(params.view) === "card" ? "card" : "table";
  const currentPage = Math.max(Number(getValue(params.page) || "1") || 1, 1);

  const categories = await db.menuCategory.findMany({
    include: { _count: { select: { items: true } } },
    orderBy: { displayOrder: "asc" },
  });
  const where: Prisma.MenuItemWhereInput = {};

  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { category: { name: { contains: q, mode: "insensitive" } } },
    ];
  }

  if (categoryIds.length) {
    where.categoryId = { in: categoryIds };
  }

  if (availability.length === 1) {
    where.isAvailable = availability[0] === "available";
  }

  if (tags.includes("bestSeller")) {
    where.isBestSeller = true;
  }

  if (tags.includes("promo")) {
    where.isPromo = true;
  }

  const [totalItems, totalMenuItems, availableItems, soldOutItems, bestSellerItems, promoItems] =
    await Promise.all([
      db.menuItem.count({ where }),
      db.menuItem.count(),
      db.menuItem.count({ where: { isAvailable: true } }),
      db.menuItem.count({ where: { isAvailable: false } }),
      db.menuItem.count({ where: { isBestSeller: true } }),
      db.menuItem.count({ where: { isPromo: true } }),
    ]);

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const items = await db.menuItem.findMany({
    where,
    include: { category: true },
    orderBy: { createdAt: "desc" },
    skip: (safePage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });
  const filters = { q, category: categoryIds, availability, tag: tags, view };
  const visiblePages = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (page) => Math.abs(page - safePage) <= 2 || page === 1 || page === totalPages,
  );

  return (
    <AdminShell title={t("admin.menu.title")}>
      <Stagger className="grid gap-4 md:grid-cols-4">
        {[
          { label: t("admin.dashboard.menuItems"), value: totalMenuItems, icon: Coffee },
          { label: t("admin.menu.available"), value: availableItems, icon: Coffee },
          { label: t("admin.dashboard.soldOut"), value: soldOutItems, icon: Layers3 },
          { label: t("menu.bestSeller"), value: bestSellerItems, icon: Sparkles },
        ].map(({ label, value, icon: Icon }) => (
          <StaggerItem key={label}>
            <div className="card flex min-h-28 items-center justify-between gap-4 p-5">
              <div>
                <p className="subtle text-xs font-black tracking-[0.18em] uppercase">{label}</p>
                <p className="mt-2 text-3xl font-black">{value}</p>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_14%,white)] text-[var(--accent)]">
                <Icon className="h-5 w-5" />
              </span>
            </div>
          </StaggerItem>
        ))}
      </Stagger>

      <Stagger className="mt-6 grid gap-6">
        <StaggerItem>
          <div className="card flex flex-wrap items-start justify-between gap-4 p-6">
            <div>
              <p className="subtle text-xs font-black tracking-[0.18em] uppercase">
                {t("admin.menu.catalog")}
              </p>
              <h2 className="mt-2 text-xl font-black">
                {formatText("admin.menu.found", { total: String(totalItems) })}
              </h2>
              <p className="subtle mt-2">{t("admin.menu.subtitle")}</p>
              {promoItems ? (
                <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--accent)_14%,white)] px-3 py-1.5 text-xs font-black text-[var(--accent)]">
                  <BadgePercent className="h-4 w-4" />
                  {formatText("admin.menu.promoCount", { count: String(promoItems) })}
                </span>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <form action={createCategory} className="grid gap-2 sm:grid-cols-[180px_auto]">
                <input
                  className="input min-h-10 rounded-lg py-2 text-sm"
                  name="name"
                  placeholder={t("admin.menu.categoryName")}
                />
                <Button size="sm" type="submit" variant="secondary">
                  {t("admin.menu.addCategory")}
                </Button>
              </form>
              <Button
                href="/admin/menu/new"
                prefix={<Plus className="h-4 w-4" />}
                variant="primary"
              >
                {t("admin.menu.addMenuItem")}
              </Button>
            </div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <CategoryBadges categories={categories} />
        </StaggerItem>

        <StaggerItem>
          <MenuFilters
            availability={availability}
            categories={categories}
            categoryIds={categoryIds}
            key={JSON.stringify(filters)}
            q={q}
            tags={tags}
            view={view}
          />
        </StaggerItem>

        <StaggerItem>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="subtle text-sm">
              {formatText("admin.menu.pageInfo", {
                total: String(totalItems),
                page: String(safePage),
                pages: String(totalPages),
              })}
            </p>
          </div>

          {view === "card" ? <MenuCardGrid items={items} /> : <MenuTable items={items} />}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="subtle text-sm">
              {formatText("admin.events.showing", {
                from: String((safePage - 1) * PAGE_SIZE + (items.length ? 1 : 0)),
                to: String((safePage - 1) * PAGE_SIZE + items.length),
                total: String(totalItems),
              })}
            </p>
            <div className="flex items-center gap-1.5">
              <Button
                aria-disabled={safePage <= 1}
                aria-label={t("admin.events.prev")}
                className={safePage <= 1 ? "pointer-events-none" : ""}
                href={buildPageHref(Math.max(1, safePage - 1), filters)}
                prefix={<ChevronLeft className="h-4 w-4" />}
                size="icon"
                variant="secondary"
              />
              {visiblePages.map((page, index) => {
                const previous = visiblePages[index - 1];
                const showGap = previous && page - previous > 1;

                return (
                  <div key={page} className="flex items-center gap-2">
                    {showGap ? <span className="subtle px-1 text-sm">...</span> : null}
                    <Button
                      href={buildPageHref(page, filters)}
                      size="sm"
                      variant={page === safePage ? "primary" : "secondary"}
                    >
                      {page}
                    </Button>
                  </div>
                );
              })}
              <Button
                aria-disabled={safePage >= totalPages}
                aria-label={t("admin.events.next")}
                className={safePage >= totalPages ? "pointer-events-none" : ""}
                href={buildPageHref(Math.min(totalPages, safePage + 1), filters)}
                prefix={<ChevronRight className="h-4 w-4" />}
                size="icon"
                variant="secondary"
              />
            </div>
          </div>
        </StaggerItem>
      </Stagger>
    </AdminShell>
  );
}

type MenuItemWithCategory = Prisma.MenuItemGetPayload<{ include: { category: true } }>;
type CategoryWithCount = Prisma.MenuCategoryGetPayload<{
  include: { _count: { select: { items: true } } };
}>;

function CategoryBadges({ categories }: { categories: CategoryWithCount[] }) {
  return (
    <section className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="subtle text-xs font-black tracking-[0.18em] uppercase">
            {t("table.category")}
          </p>
          <h2 className="mt-2 text-lg font-black">{t("admin.menu.categoryTitle")}</h2>
        </div>
        <span className="rounded-full bg-[color-mix(in_srgb,var(--surface)_72%,white)] px-3 py-1.5 text-xs font-black">
          {formatText("admin.menu.categoryCount", { count: String(categories.length) })}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {categories.length ? (
          categories.map((category) => {
            const hasItems = category._count.items > 0;

            return (
              <div
                className="border-line inline-flex min-h-10 items-center gap-2 rounded-full border bg-[color-mix(in_srgb,var(--card)_76%,white)] px-3 py-1.5 text-sm font-black"
                key={category.id}
              >
                <span>{category.name}</span>
                <span className="subtle text-xs">{category._count.items} menu</span>
                <form action={deleteCategory.bind(null, category.id)}>
                  <button
                    aria-label={formatText("admin.menu.deleteCategoryLabel", { name: category.name })}
                    className={
                      hasItems
                        ? "grid h-7 w-7 cursor-not-allowed place-items-center rounded-full text-[var(--muted)] opacity-40"
                        : "grid h-7 w-7 place-items-center rounded-full text-red-700 transition hover:bg-red-50"
                    }
                    disabled={hasItems}
                    title={
                      hasItems
                        ? t("admin.menu.deleteCategoryDisabled")
                        : t("admin.menu.deleteCategory")
                    }
                    type="submit"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            );
          })
        ) : (
          <p className="subtle text-sm">{t("admin.menu.categoryEmpty")}</p>
        )}
      </div>
    </section>
  );
}

function getDiscountedPrice(item: MenuItemWithCategory) {
  const pricing = getMenuPricing(item.price, item.discountPercent);

  return { discount: pricing.discount, discountedPrice: pricing.finalPrice };
}

function MenuPrice({
  item,
  align = "left",
}: {
  item: MenuItemWithCategory;
  align?: "left" | "right";
}) {
  const { discount, discountedPrice } = getDiscountedPrice(item);

  if (!discount) {
    return <span className="font-black">{formatPrice(item.price.toString())}</span>;
  }

  return (
    <div className={align === "right" ? "text-right" : undefined}>
      <div className="inline-flex items-center gap-2 rounded-full bg-[color-mix(in_srgb,#dc2626_12%,white)] px-2.5 py-1 text-[11px] font-black text-[#991b1b]">
        <BadgePercent className="h-3.5 w-3.5" />
          {formatText("admin.menu.discountBadge", { value: String(discount) })}
      </div>
      <div className="mt-1 flex flex-wrap items-baseline gap-2">
        <span className="text-lg font-black text-[#991b1b]">
          {formatPrice(String(discountedPrice))}
        </span>
        <span className="subtle text-xs font-bold line-through">
          {formatPrice(item.price.toString())}
        </span>
      </div>
    </div>
  );
}

function MenuImage({ item }: { item: MenuItemWithCategory }) {
  return (
    <div className="border-line grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border bg-[color-mix(in_srgb,var(--surface)_72%,white)]">
      {item.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt="" className="h-full w-full object-cover" src={item.imageUrl} />
      ) : (
        <ImageIcon className="h-5 w-5 text-[var(--muted)]" />
      )}
    </div>
  );
}

function MenuLabels({ item }: { item: MenuItemWithCategory }) {
  return (
    <>
      {item.isBestSeller ? (
        <span className="rounded-full bg-[color-mix(in_srgb,var(--accent)_14%,white)] px-2 py-1 text-[10px] font-black text-[var(--accent)] uppercase">
          {t("menu.bestSeller")}
        </span>
      ) : null}
      {item.isPromo ? (
        <span className="rounded-full bg-[color-mix(in_srgb,#15803d_12%,white)] px-2 py-1 text-[10px] font-black text-[#166534] uppercase">
          {t("menu.promo")}
        </span>
      ) : null}
      {item.discountPercent > 0 ? (
        <span className="rounded-full bg-[color-mix(in_srgb,#dc2626_12%,white)] px-2 py-1 text-[10px] font-black text-[#991b1b] uppercase">
          -{item.discountPercent}%
        </span>
      ) : null}
    </>
  );
}

function MenuTable({ items }: { items: MenuItemWithCategory[] }) {
  return (
    <Table tableClassName="min-w-[860px]">
      <THead>
        <Tr className="hover:bg-transparent">
          <Th>{t("table.name")}</Th>
          <Th>{t("table.category")}</Th>
          <Th>{t("table.price")}</Th>
          <Th>{t("table.status")}</Th>
          <Th>{t("table.action")}</Th>
        </Tr>
      </THead>
      <TBody>
        {items.length ? (
          items.map((item) => (
            <Tr key={item.id}>
              <Td>
                <div className="flex min-w-80 gap-3">
                  <MenuImage item={item} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <b>{item.name}</b>
                      <MenuLabels item={item} />
                    </div>
                    <p className="subtle mt-1 line-clamp-2 max-w-md">
                      {item.description || t("admin.menu.noDescription")}
                    </p>
                  </div>
                </div>
              </Td>
              <Td>
                <span className="border-line rounded-full border px-3 py-1.5 text-xs font-black">
                  {item.category.name}
                </span>
              </Td>
              <Td>
                <MenuPrice item={item} />
              </Td>
              <Td>
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-black ${availabilityBadgeClass(item.isAvailable)}`}
                >
                  {item.isAvailable ? t("admin.menu.available") : t("admin.menu.soldOut")}
                </span>
              </Td>
              <Td>
                <div className="flex flex-wrap gap-2">
                  <Button href={`/admin/menu/${item.id}/edit`} size="sm" variant="secondary">
                    {t("admin.menu.edit")}
                  </Button>
                  <form action={toggleMenuItem.bind(null, item.id, item.isAvailable)}>
                    <Button size="sm" type="submit" variant="secondary">
                      {item.isAvailable ? t("admin.menu.soldOut") : t("admin.menu.available")}
                    </Button>
                  </form>
                </div>
              </Td>
            </Tr>
          ))
        ) : (
          <Tr>
            <Td colSpan={5}>{t("admin.menu.empty")}</Td>
          </Tr>
        )}
      </TBody>
    </Table>
  );
}

function MenuCardGrid({ items }: { items: MenuItemWithCategory[] }) {
  if (!items.length) {
    return (
      <div className="card grid min-h-72 place-items-center p-8 text-center">
        <div>
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[color-mix(in_srgb,var(--accent)_14%,white)] text-[var(--accent)]">
            <Coffee className="h-7 w-7" />
          </span>
          <h3 className="mt-4 text-xl font-black">{t("admin.menu.empty")}</h3>
          <p className="subtle mt-2 max-w-sm text-sm">
            {t("admin.menu.emptyHint")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <article key={item.id} className="card overflow-hidden">
          <div className="grid aspect-[4/3] place-items-center bg-[color-mix(in_srgb,var(--surface)_72%,white)]">
            {item.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt="" className="h-full w-full object-cover" src={item.imageUrl} />
            ) : (
              <ImageIcon className="h-8 w-8 text-[var(--muted)]" />
            )}
          </div>
          <div className="grid gap-4 p-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-black">{item.name}</h3>
                <MenuLabels item={item} />
              </div>
              <p className="subtle mt-1 line-clamp-2 text-sm">
                {item.description || t("admin.menu.noDescription")}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="border-line rounded-full border px-3 py-1.5 text-xs font-black">
                {item.category.name}
              </span>
              <MenuPrice align="right" item={item} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-black ${availabilityBadgeClass(item.isAvailable)}`}
              >
                {item.isAvailable ? t("admin.menu.available") : t("admin.menu.soldOut")}
              </span>
              <div className="flex flex-wrap gap-2">
                <Button href={`/admin/menu/${item.id}/edit`} size="sm" variant="secondary">
                  {t("admin.menu.edit")}
                </Button>
                <form action={toggleMenuItem.bind(null, item.id, item.isAvailable)}>
                  <Button size="sm" type="submit" variant="secondary">
                    {item.isAvailable ? t("admin.menu.soldOut") : t("admin.menu.available")}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
