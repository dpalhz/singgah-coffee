"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import type { MenuCategory } from "@prisma/client";
import { Grid2X2, ListFilter, Search, Table2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { formatText, t } from "@/lib/i18n";

const SEARCH_DEBOUNCE_MS = 450;

type MenuFiltersProps = {
  categories: MenuCategory[];
  q: string;
  categoryIds: string[];
  availability: string[];
  tags: string[];
  view: "table" | "card";
};

type OpenDropdown = "category" | "availability" | "tags" | null;

const AVAILABILITY_OPTIONS = [
  { value: "available", label: t("admin.menu.available") },
  { value: "soldOut", label: t("admin.menu.soldOut") },
] as const;

const TAG_OPTIONS = [
  { value: "bestSeller", label: t("menu.bestSeller") },
  { value: "promo", label: t("menu.promo") },
] as const;

function getMultiSelectLabel(
  selected: string[],
  options: ReadonlyArray<{ value: string; label: string }>,
) {
  if (!selected.length) return t("admin.events.filter.all");
  if (selected.length === 1) {
    return options.find((option) => option.value === selected[0])?.label ?? selected[0];
  }
  return formatText("admin.menu.filter.selectedCount", { count: String(selected.length) });
}

export function MenuFilters({
  categories,
  q,
  categoryIds,
  availability,
  tags,
  view,
}: MenuFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filtersRef = useRef<HTMLDivElement>(null);
  const [, startTransition] = useTransition();
  const [query, setQuery] = useState(q);
  const [selectedCategories, setSelectedCategories] = useState(categoryIds);
  const [selectedAvailability, setSelectedAvailability] = useState(availability);
  const [selectedTags, setSelectedTags] = useState(tags);
  const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null);

  const categoryOptions = categories.map((category) => ({
    value: category.id,
    label: category.name,
  }));

  const replaceFilters = useCallback(
    (update: (params: URLSearchParams) => void) => {
      const nextParams = new URLSearchParams(searchParams.toString());
      update(nextParams);
      nextParams.delete("page");

      const queryString = nextParams.toString();
      startTransition(() => {
        router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
      });
    },
    [pathname, router, searchParams],
  );

  const setMultiValue = useCallback(
    (key: "category" | "availability" | "tag", values: string[]) => {
      replaceFilters((params) => {
        params.delete(key);
        values.forEach((value) => params.append(key, value));
      });
    },
    [replaceFilters],
  );

  useEffect(() => {
    const nextQuery = query.trim();
    if (nextQuery === q) return;

    const timer = window.setTimeout(() => {
      replaceFilters((params) => {
        if (nextQuery) {
          params.set("q", nextQuery);
        } else {
          params.delete("q");
        }
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [query, q, replaceFilters]);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!filtersRef.current?.contains(event.target as Node)) setOpenDropdown(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenDropdown(null);
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <div ref={filtersRef} className="card flex flex-wrap items-end gap-3 p-4">
      <div className="grid min-w-[240px] flex-[1.4] gap-1.5">
        <label className="text-xs font-bold tracking-[0.16em] uppercase" htmlFor="menu-q">
          {t("admin.menu.filter.search")}
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            className="input min-h-10 rounded-lg py-2 pr-3 text-sm"
            id="menu-q"
            name="q"
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("admin.menu.filter.searchPlaceholder")}
            style={{ paddingLeft: "2.75rem" }}
            value={query}
          />
        </div>
      </div>

      <FilterDropdown
        label={t("table.category")}
        open={openDropdown === "category"}
        setOpen={() => setOpenDropdown((current) => (current === "category" ? null : "category"))}
        value={getMultiSelectLabel(selectedCategories, categoryOptions)}
      >
        {categoryOptions.length ? (
          categoryOptions.map((option) => (
            <label key={option.value} className="flex items-center gap-2 text-sm font-medium">
              <input
                checked={selectedCategories.includes(option.value)}
                onChange={(event) => {
                  const nextValues = event.target.checked
                    ? [...selectedCategories, option.value]
                    : selectedCategories.filter((value) => value !== option.value);
                  setSelectedCategories(nextValues);
                  setMultiValue("category", nextValues);
                }}
                type="checkbox"
              />
              <span>{option.label}</span>
            </label>
          ))
        ) : (
          <p className="subtle text-sm">{t("admin.menu.filter.noCategory")}</p>
        )}
      </FilterDropdown>

      <FilterDropdown
        label={t("table.status")}
        open={openDropdown === "availability"}
        setOpen={() =>
          setOpenDropdown((current) => (current === "availability" ? null : "availability"))
        }
        value={getMultiSelectLabel(selectedAvailability, AVAILABILITY_OPTIONS)}
      >
        {AVAILABILITY_OPTIONS.map((option) => (
          <label key={option.value} className="flex items-center gap-2 text-sm font-medium">
            <input
              checked={selectedAvailability.includes(option.value)}
              onChange={(event) => {
                const nextValues = event.target.checked
                  ? [...selectedAvailability, option.value]
                  : selectedAvailability.filter((value) => value !== option.value);
                setSelectedAvailability(nextValues);
                setMultiValue("availability", nextValues);
              }}
              type="checkbox"
            />
            <span>{option.label}</span>
          </label>
        ))}
      </FilterDropdown>

      <FilterDropdown
        label={t("admin.menu.filter.label")}
        open={openDropdown === "tags"}
        setOpen={() => setOpenDropdown((current) => (current === "tags" ? null : "tags"))}
        value={getMultiSelectLabel(selectedTags, TAG_OPTIONS)}
      >
        {TAG_OPTIONS.map((option) => (
          <label key={option.value} className="flex items-center gap-2 text-sm font-medium">
            <input
              checked={selectedTags.includes(option.value)}
              onChange={(event) => {
                const nextValues = event.target.checked
                  ? [...selectedTags, option.value]
                  : selectedTags.filter((value) => value !== option.value);
                setSelectedTags(nextValues);
                setMultiValue("tag", nextValues);
              }}
              type="checkbox"
            />
            <span>{option.label}</span>
          </label>
        ))}
      </FilterDropdown>

      <div className="grid gap-1.5">
        <span className="text-xs font-bold tracking-[0.16em] uppercase">
          {t("admin.menu.filter.view")}
        </span>
        <div className="border-line flex rounded-xl border bg-[var(--input)] p-1">
          <ViewButton active={view === "table"} label={t("admin.menu.filter.view.table")} value="table" />
          <ViewButton active={view === "card"} label={t("admin.menu.filter.view.card")} value="card" />
        </div>
      </div>
    </div>
  );

  function ViewButton({
    active,
    label,
    value,
  }: {
    active: boolean;
    label: string;
    value: "table" | "card";
  }) {
    const Icon = value === "table" ? Table2 : Grid2X2;

    return (
      <button
        aria-pressed={active}
        className={
          active
            ? "inline-flex min-h-9 items-center gap-2 rounded-lg bg-[var(--primary)] px-3 text-sm font-black text-white"
            : "inline-flex min-h-9 items-center gap-2 rounded-lg px-3 text-sm font-black text-[var(--muted)] transition hover:text-[var(--foreground)]"
        }
        onClick={() => {
          replaceFilters((params) => {
            params.set("view", value);
          });
        }}
        type="button"
      >
        <Icon className="h-4 w-4" />
        {label}
      </button>
    );
  }
}

function FilterDropdown({
  children,
  label,
  open,
  setOpen,
  value,
}: {
  children: React.ReactNode;
  label: string;
  open: boolean;
  setOpen: () => void;
  value: string;
}) {
  return (
    <div className="grid min-w-[180px] flex-1 gap-1.5">
      <label className="text-xs font-bold tracking-[0.16em] uppercase">{label}</label>
      <div className="relative">
        <button
          aria-expanded={open}
          className="input flex min-h-10 cursor-pointer items-center justify-between rounded-lg py-2 text-left text-sm"
          onClick={setOpen}
          type="button"
        >
          <span className="truncate">{value}</span>
          <ListFilter className="h-4 w-4 shrink-0 text-[var(--muted)]" />
        </button>
        {open ? (
          <div className="card absolute top-[calc(100%+0.5rem)] left-0 z-20 grid min-w-full gap-2 p-3">
            {children}
          </div>
        ) : null}
      </div>
    </div>
  );
}
