"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgePercent,
  ChevronDown,
  Coffee,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
} from "lucide-react";
import clsx from "clsx";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";
import { formatText, t } from "@/lib/i18n";
import type {
  PublicMenuCategory,
  PublicMenuFilters,
  PublicMenuItem,
  PublicMenuPage,
  PublicMenuSort,
  PublicMenuTag,
} from "@/lib/public-menu";

const TAG_OPTIONS: Array<{ icon: React.ElementType; key: PublicMenuTag; label: string }> = [
  { icon: Sparkles, key: "bestSeller", label: t("menu.bestSeller") },
  { icon: Tag, key: "promo", label: t("menu.promo") },
  { icon: BadgePercent, key: "discount", label: t("menu.filter.discount") },
];

const SORT_OPTIONS: Array<{ label: string; value: PublicMenuSort }> = [
  { label: t("menu.sort.recommended"), value: "recommended" },
  { label: t("menu.sort.newest"), value: "newest" },
  { label: t("menu.sort.priceAsc"), value: "priceAsc" },
  { label: t("menu.sort.priceDesc"), value: "priceDesc" },
  { label: t("menu.sort.discount"), value: "discount" },
];

type PublicMenuBrowserProps = {
  categories: PublicMenuCategory[];
  initialFilters: PublicMenuFilters;
  initialPage: PublicMenuPage;
};

export function PublicMenuBrowser({
  categories,
  initialFilters,
  initialPage,
}: PublicMenuBrowserProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState(initialFilters.q);
  const [debouncedQuery, setDebouncedQuery] = useState(initialFilters.q);
  const [categoryId, setCategoryId] = useState(initialFilters.categoryId);
  const [sort, setSort] = useState<PublicMenuSort>(initialFilters.sort);
  const [tags, setTags] = useState<PublicMenuTag[]>(initialFilters.tags);
  const [items, setItems] = useState<PublicMenuItem[]>(initialPage.items);
  const [nextCursor, setNextCursor] = useState<string | null>(initialPage.nextCursor);
  const [total, setTotal] = useState(initialPage.total);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const didMountRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const hasActiveFilters = Boolean(
    query.trim() || categoryId || tags.length || sort !== "recommended",
  );

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 320);
    return () => clearTimeout(timer);
  }, [query]);

  const buildParams = useCallback(
    (cursor?: string | null) => {
      const params = new URLSearchParams();
      if (debouncedQuery) params.set("q", debouncedQuery);
      if (categoryId) params.set("category", categoryId);
      tags.forEach((tag) => params.append("tag", tag));
      if (sort !== "recommended") params.set("sort", sort);
      if (cursor) params.set("cursor", cursor);
      return params;
    },
    [categoryId, debouncedQuery, sort, tags],
  );

  const fetchMenu = useCallback(
    async (cursor?: string | null, signal?: AbortSignal) => {
      const params = buildParams(cursor);
      const response = await fetch(`/api/public-menu?${params.toString()}`, { signal });

      if (!response.ok) {
        throw new Error(t("menu.error"));
      }

      return (await response.json()) as PublicMenuPage;
    },
    [buildParams],
  );

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }

    const controller = new AbortController();
    const params = buildParams();
    const href = params.size ? `${pathname}?${params.toString()}` : pathname;

    setIsLoading(true);
    setError("");
    router.replace(href, { scroll: false });

    fetchMenu(null, controller.signal)
      .then((data) => {
        setItems(data.items);
        setNextCursor(data.nextCursor);
        setTotal(data.total);
      })
      .catch((fetchError: unknown) => {
        if (fetchError instanceof DOMException && fetchError.name === "AbortError") return;
        setError(t("menu.error"));
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, [buildParams, fetchMenu, pathname, router]);

  const loadMore = useCallback(async () => {
    if (!nextCursor || isLoading || isLoadingMore) return;

    setIsLoadingMore(true);
    setError("");

    try {
      const data = await fetchMenu(nextCursor);
      setItems((currentItems) => {
        const seen = new Set(currentItems.map((item) => item.id));
        return [...currentItems, ...data.items.filter((item) => !seen.has(item.id))];
      });
      setNextCursor(data.nextCursor);
      setTotal(data.total);
    } catch {
      setError(t("menu.error"));
    } finally {
      setIsLoadingMore(false);
    }
  }, [fetchMenu, isLoading, isLoadingMore, nextCursor]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !nextCursor) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMore();
        }
      },
      { rootMargin: "360px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore, nextCursor]);

  function toggleTag(tag: PublicMenuTag) {
    setTags((currentTags) =>
      currentTags.includes(tag)
        ? currentTags.filter((currentTag) => currentTag !== tag)
        : [...currentTags, tag],
    );
  }

  function resetFilters() {
    setQuery("");
    setDebouncedQuery("");
    setCategoryId("");
    setTags([]);
    setSort("recommended");
  }

  return (
    <section className="container-page pb-16">
      <div className="relative z-10 -mt-10 mb-8 rounded-2xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--card)_94%,transparent)] p-4 shadow-[0_18px_54px_var(--shadow)] backdrop-blur sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[minmax(18rem,1fr)_auto] lg:items-start">
          <label className="relative block min-w-0" htmlFor="public-menu-search">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <input
              className="h-12 w-full rounded-xl border border-[var(--line)] bg-[var(--input)] pr-4 pl-10 text-sm font-bold transition outline-none placeholder:font-medium placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--accent)_16%,transparent)]"
              id="public-menu-search"
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("menu.searchPlaceholder")}
              type="search"
              value={query}
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-[minmax(12rem,1fr)_auto]">
            <label className="relative block min-w-0" htmlFor="public-menu-sort">
              <span className="sr-only">{t("menu.sort.label")}</span>
              <select
                className="h-12 w-full appearance-none rounded-xl border border-[var(--line)] bg-[var(--input)] px-3 pr-10 text-sm font-black transition outline-none focus:border-[var(--accent)]"
                id="public-menu-sort"
                onChange={(event) => setSort(event.target.value as PublicMenuSort)}
                value={sort}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            </label>
            <Button
              disabled={!hasActiveFilters}
              onClick={resetFilters}
              prefix={<RotateCcw className="h-4 w-4" />}
              variant="secondary"
            >
              {t("menu.clearFilters")}
            </Button>
          </div>
        </div>

        <div className="mt-4 grid gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-black tracking-[0.16em] text-[var(--muted)] uppercase">
              <Coffee className="h-4 w-4" />
              {t("menu.categoryFilter")}
            </div>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              <FilterChip active={!categoryId} onClick={() => setCategoryId("")}>
                {t("menu.allCategories")}
              </FilterChip>
              {categories.map((category) => (
                <FilterChip
                  active={categoryId === category.id}
                  key={category.id}
                  onClick={() => setCategoryId(category.id)}
                >
                  {category.name}
                </FilterChip>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-black tracking-[0.16em] text-[var(--muted)] uppercase">
              <SlidersHorizontal className="h-4 w-4" />
              {t("menu.labelFilter")}
            </div>
            <div className="flex flex-wrap gap-2">
              {TAG_OPTIONS.map(({ icon: Icon, key, label }) => (
                <FilterChip active={tags.includes(key)} key={key} onClick={() => toggleTag(key)}>
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </FilterChip>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="subtle text-sm font-bold">
          {formatText("menu.resultCount", { total: String(total) })}
        </p>
        {isLoading ? (
          <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)]">
            <Spinner />
            {t("menu.loading")}
          </span>
        ) : null}
      </div>

      {error ? (
        <div className="mb-5 rounded-xl border border-[var(--danger)] bg-[color-mix(in_srgb,var(--danger)_10%,var(--card))] px-4 py-3 text-sm font-bold text-[var(--danger-ink)]">
          {error}
        </div>
      ) : null}

      {items.length ? (
        <div className={clsx("public-grid-three grid gap-4 sm:gap-5", isLoading && "opacity-60")}>
          {items.map((item) => (
            <MenuCard item={item} key={item.id} />
          ))}
        </div>
      ) : (
        <div className="card grid min-h-80 place-items-center p-8 text-center">
          <div>
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]">
              <Coffee className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-xl font-black">{t("menu.emptyTitle")}</h2>
            <p className="subtle mx-auto mt-2 max-w-sm text-sm">{t("menu.emptyDescription")}</p>
          </div>
        </div>
      )}

      {nextCursor ? (
        <div ref={sentinelRef} className="flex justify-center py-8">
          {isLoadingMore ? (
            <span className="inline-flex items-center gap-2 text-sm font-black text-[var(--accent)]">
              <Spinner />
              {t("menu.loadingMore")}
            </span>
          ) : (
            <Button
              onClick={loadMore}
              prefix={<ChevronDown className="h-4 w-4" />}
              variant="secondary"
            >
              {t("menu.loadMore")}
            </Button>
          )}
        </div>
      ) : items.length ? (
        <p className="subtle py-8 text-center text-sm font-bold">{t("menu.endOfList")}</p>
      ) : null}
    </section>
  );
}

function FilterChip({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      className={clsx(
        "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-3 text-sm font-black transition",
        active
          ? "border-transparent bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[0_8px_20px_color-mix(in_srgb,var(--primary)_18%,transparent)]"
          : "border-[var(--line)] bg-[var(--card)] text-[var(--muted)] hover:border-[color-mix(in_srgb,var(--accent)_26%,var(--line))] hover:text-[var(--foreground)]",
      )}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

function MenuCard({ item }: { item: PublicMenuItem }) {
  return (
    <article className="card-premium group relative h-full">
      {item.hasDiscount ? (
        <span className="absolute top-3 right-3 z-10 rounded-full bg-gradient-to-r from-red-700 to-red-600 px-2.5 py-1 text-[10px] font-bold text-white">
          {formatText("menu.discountBadge", { value: String(item.discountPercent) })}
        </span>
      ) : null}
      <div className="relative h-52 overflow-hidden bg-[var(--surface)] sm:h-56">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt={item.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            src={item.imageUrl}
          />
        ) : (
          <div className="grid h-full place-items-center p-6 text-center text-sm font-black text-[var(--muted)]">
            {t("menu.noImage")}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/16 to-transparent" />
      </div>
      <div className="grid gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-black text-[var(--accent)]">{item.categoryName}</p>
            <h3 className="mt-1 line-clamp-2 text-lg leading-snug font-black">{item.name}</h3>
          </div>
          <MenuPrice item={item} />
        </div>
        <p className="subtle line-clamp-2 min-h-10 text-sm leading-relaxed">
          {item.description || t("menu.noDescription")}
        </p>
        <div className="flex min-h-6 flex-wrap gap-1.5">
          {item.isBestSeller ? <Badge>{t("menu.bestSeller")}</Badge> : null}
          {item.isPromo ? <Badge variant="success">{t("menu.promo")}</Badge> : null}
        </div>
      </div>
    </article>
  );
}

function MenuPrice({ item }: { item: PublicMenuItem }) {
  if (!item.hasDiscount) {
    return <b className="shrink-0 text-right">{formatPrice(item.price)}</b>;
  }

  return (
    <div className="shrink-0 text-right">
      <b className="block text-lg text-[var(--danger-ink)]">{formatPrice(item.finalPrice)}</b>
      <span className="subtle text-xs font-bold line-through">{formatPrice(item.price)}</span>
    </div>
  );
}

function Badge({
  children,
  variant = "gold",
}: {
  children: React.ReactNode;
  variant?: "gold" | "success";
}) {
  return (
    <span
      className={
        variant === "success"
          ? "inline-flex rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-[9px] font-bold text-[var(--success-ink)]"
          : "badge-gold text-[9px]"
      }
    >
      {children}
    </span>
  );
}

function Spinner() {
  return (
    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--line)] border-t-[var(--accent)]" />
  );
}
