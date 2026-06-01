import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { getMenuPricing } from "@/lib/menu";

export const PUBLIC_MENU_PAGE_SIZE = 9;

export const PUBLIC_MENU_TAGS = ["bestSeller", "promo", "discount"] as const;
export const PUBLIC_MENU_SORTS = [
  "recommended",
  "newest",
  "priceAsc",
  "priceDesc",
  "discount",
] as const;

export type PublicMenuTag = (typeof PUBLIC_MENU_TAGS)[number];
export type PublicMenuSort = (typeof PUBLIC_MENU_SORTS)[number];

export type PublicMenuCategory = {
  id: string;
  name: string;
};

export type PublicMenuFilters = {
  categoryId: string;
  cursor?: string | null;
  q: string;
  sort: PublicMenuSort;
  tags: PublicMenuTag[];
};

export type PublicMenuItem = {
  id: string;
  categoryId: string;
  categoryName: string;
  description: string | null;
  discountPercent: number;
  finalPrice: number;
  hasDiscount: boolean;
  imageUrl: string | null;
  isBestSeller: boolean;
  isPromo: boolean;
  name: string;
  price: string;
};

export type PublicMenuPage = {
  items: PublicMenuItem[];
  nextCursor: string | null;
  total: number;
};

function isPublicMenuTag(value: string): value is PublicMenuTag {
  return PUBLIC_MENU_TAGS.includes(value as PublicMenuTag);
}

function isPublicMenuSort(value: string | null): value is PublicMenuSort {
  return Boolean(value && PUBLIC_MENU_SORTS.includes(value as PublicMenuSort));
}

export function parsePublicMenuFilters(searchParams: URLSearchParams): PublicMenuFilters {
  const tags = searchParams.getAll("tag").filter(isPublicMenuTag);
  const sortParam = searchParams.get("sort");

  return {
    categoryId: searchParams.get("category") || "",
    cursor: searchParams.get("cursor"),
    q: searchParams.get("q")?.trim() || "",
    sort: isPublicMenuSort(sortParam) ? sortParam : "recommended",
    tags: Array.from(new Set(tags)),
  };
}

export async function getPublicMenuCategories() {
  return db.menuCategory.findMany({
    where: { isActive: true },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, name: true },
  });
}

export async function getPublicMenuPage(filters: PublicMenuFilters): Promise<PublicMenuPage> {
  const where = buildPublicMenuWhere(filters);
  const [total, rows] = await Promise.all([
    db.menuItem.count({ where }),
    db.menuItem.findMany({
      where,
      include: { category: { select: { id: true, name: true } } },
      orderBy: getPublicMenuOrderBy(filters.sort),
      take: PUBLIC_MENU_PAGE_SIZE + 1,
      ...(filters.cursor ? { cursor: { id: filters.cursor }, skip: 1 } : {}),
    }),
  ]);
  const hasMore = rows.length > PUBLIC_MENU_PAGE_SIZE;
  const items = (hasMore ? rows.slice(0, PUBLIC_MENU_PAGE_SIZE) : rows).map(serializeMenuItem);

  return {
    items,
    nextCursor: hasMore ? (items.at(-1)?.id ?? null) : null,
    total,
  };
}

function buildPublicMenuWhere(filters: PublicMenuFilters): Prisma.MenuItemWhereInput {
  const where: Prisma.MenuItemWhereInput = {
    category: { isActive: true },
    isAvailable: true,
  };

  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q, mode: "insensitive" } },
      { description: { contains: filters.q, mode: "insensitive" } },
      { category: { name: { contains: filters.q, mode: "insensitive" } } },
    ];
  }

  if (filters.categoryId) {
    where.categoryId = filters.categoryId;
  }

  if (filters.tags.includes("bestSeller")) {
    where.isBestSeller = true;
  }

  if (filters.tags.includes("promo")) {
    where.isPromo = true;
  }

  if (filters.tags.includes("discount")) {
    where.discountPercent = { gt: 0 };
  }

  return where;
}

function getPublicMenuOrderBy(sort: PublicMenuSort): Prisma.MenuItemOrderByWithRelationInput[] {
  switch (sort) {
    case "newest":
      return [{ createdAt: "desc" }, { id: "desc" }];
    case "priceAsc":
      return [{ price: "asc" }, { displayOrder: "asc" }, { id: "asc" }];
    case "priceDesc":
      return [{ price: "desc" }, { displayOrder: "asc" }, { id: "asc" }];
    case "discount":
      return [{ discountPercent: "desc" }, { displayOrder: "asc" }, { id: "asc" }];
    case "recommended":
    default:
      return [
        { isBestSeller: "desc" },
        { isPromo: "desc" },
        { category: { displayOrder: "asc" } },
        { displayOrder: "asc" },
        { createdAt: "asc" },
        { id: "asc" },
      ];
  }
}

function serializeMenuItem(
  item: Prisma.MenuItemGetPayload<{ include: { category: { select: { id: true; name: true } } } }>,
): PublicMenuItem {
  const pricing = getMenuPricing(item.price, item.discountPercent);

  return {
    id: item.id,
    categoryId: item.categoryId,
    categoryName: item.category.name,
    description: item.description,
    discountPercent: item.discountPercent,
    finalPrice: pricing.finalPrice,
    hasDiscount: pricing.hasDiscount,
    imageUrl: item.imageUrl,
    isBestSeller: item.isBestSeller,
    isPromo: item.isPromo,
    name: item.name,
    price: item.price.toString(),
  };
}
