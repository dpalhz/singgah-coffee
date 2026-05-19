"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { CalendarDays, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { formatText, statusLabel, t } from "@/lib/i18n";

const SEARCH_DEBOUNCE_MS = 450;

type LiveMusicFiltersProps = {
  q: string;
  status: string;
  dateFrom: string;
  dateTo: string;
};

type OpenDropdown = "date" | "status" | null;

const STATUS_OPTIONS = [
  { value: "SCHEDULED", label: statusLabel("SCHEDULED") },
  { value: "FINISHED", label: statusLabel("FINISHED") },
  { value: "CANCELLED", label: statusLabel("CANCELLED") },
] as const;

function getDateRangeLabel(dateFrom: string, dateTo: string) {
  if (dateFrom && dateTo) return `${dateFrom} - ${dateTo}`;
  if (dateFrom) return formatText("admin.music.filter.startFrom", { date: dateFrom });
  if (dateTo) return formatText("admin.music.filter.until", { date: dateTo });
  return t("admin.music.filter.all");
}

export function LiveMusicFilters({ q, status, dateFrom, dateTo }: LiveMusicFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filtersRef = useRef<HTMLDivElement>(null);
  const [, startTransition] = useTransition();
  const [query, setQuery] = useState(q);
  const [pendingDateFrom, setPendingDateFrom] = useState(dateFrom);
  const [pendingDateTo, setPendingDateTo] = useState(dateTo);
  const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null);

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

  const selectedStatusLabel =
    STATUS_OPTIONS.find((option) => option.value === status)?.label ?? t("admin.music.filter.all");

  return (
    <div ref={filtersRef} className="card flex flex-wrap gap-3 p-4">
      <div className="grid min-w-[240px] flex-[1.4] gap-1.5">
        <label className="text-xs font-bold tracking-[0.16em] uppercase" htmlFor="music-q">
          {t("admin.music.filter.search")}
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            className="input min-h-10 rounded-lg py-2 pr-3 text-sm"
            id="music-q"
            name="q"
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("admin.music.filter.searchPlaceholder")}
            style={{ paddingLeft: "2.75rem" }}
            value={query}
          />
        </div>
      </div>

      <div className="grid min-w-[230px] flex-1 gap-1.5">
        <label className="text-xs font-bold tracking-[0.16em] uppercase">
          {t("admin.music.filter.dateRange")}
        </label>
        <div className="relative">
          <button
            aria-expanded={openDropdown === "date"}
            className="input flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-lg py-2 text-left text-sm"
            onClick={() => setOpenDropdown((current) => (current === "date" ? null : "date"))}
            type="button"
          >
            <span className="truncate">{getDateRangeLabel(dateFrom, dateTo)}</span>
            <CalendarDays className="h-4 w-4 shrink-0 text-[var(--muted)]" />
          </button>
          {openDropdown === "date" ? (
            <div className="card absolute top-[calc(100%+0.5rem)] left-0 z-20 grid w-[min(22rem,calc(100vw-2rem))] gap-3 p-3">
              <div className="grid gap-1.5">
                <label className="text-xs font-bold tracking-[0.16em] uppercase" htmlFor="dateFrom">
                  {t("admin.music.filter.dateFrom")}
                </label>
                <input
                  className="input min-h-10 rounded-lg py-2 text-sm"
                  id="dateFrom"
                  onChange={(event) => setPendingDateFrom(event.target.value)}
                  type="date"
                  value={pendingDateFrom}
                />
              </div>
              <div className="grid gap-1.5">
                <label className="text-xs font-bold tracking-[0.16em] uppercase" htmlFor="dateTo">
                  {t("admin.music.filter.dateTo")}
                </label>
                <input
                  className="input min-h-10 rounded-lg py-2 text-sm"
                  id="dateTo"
                  onChange={(event) => setPendingDateTo(event.target.value)}
                  type="date"
                  value={pendingDateTo}
                />
              </div>
              <Button
                onClick={() => {
                  replaceFilters((params) => {
                    if (pendingDateFrom) {
                      params.set("dateFrom", pendingDateFrom);
                    } else {
                      params.delete("dateFrom");
                    }

                    if (pendingDateTo) {
                      params.set("dateTo", pendingDateTo);
                    } else {
                      params.delete("dateTo");
                    }
                  });
                  setOpenDropdown(null);
                }}
                size="sm"
                type="button"
                variant="primary"
              >
                {t("admin.music.filter.applyDate")}
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid min-w-[180px] flex-1 gap-1.5">
        <label className="text-xs font-bold tracking-[0.16em] uppercase">
          {t("admin.music.filter.status")}
        </label>
        <div className="relative">
          <button
            aria-expanded={openDropdown === "status"}
            className="input flex min-h-10 cursor-pointer items-center justify-between rounded-lg py-2 text-left text-sm"
            onClick={() => setOpenDropdown((current) => (current === "status" ? null : "status"))}
            type="button"
          >
            <span>{selectedStatusLabel}</span>
            <span
              className={
                openDropdown === "status"
                  ? "subtle rotate-180 text-xs transition"
                  : "subtle text-xs transition"
              }
            >
              ▾
            </span>
          </button>
          {openDropdown === "status" ? (
            <div className="card absolute top-[calc(100%+0.5rem)] left-0 z-20 grid min-w-full gap-2 p-3">
              <button
                className="text-left text-sm font-medium"
                onClick={() => {
                  replaceFilters((params) => params.delete("status"));
                  setOpenDropdown(null);
                }}
                type="button"
              >
                {t("admin.music.filter.all")}
              </button>
              {STATUS_OPTIONS.map((option) => (
                <button
                  className="text-left text-sm font-medium"
                  key={option.value}
                  onClick={() => {
                    replaceFilters((params) => params.set("status", option.value));
                    setOpenDropdown(null);
                  }}
                  type="button"
                >
                  {option.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
