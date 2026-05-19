"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { CalendarDays, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { formatText, t } from "@/lib/i18n";

const SEARCH_DEBOUNCE_MS = 450;

const EVENT_STATUS_OPTIONS = [
  { value: "UPCOMING", label: t("common.status.upcoming") },
  { value: "ONGOING", label: t("common.status.ongoing") },
  { value: "FINISHED", label: t("common.status.finished") },
  { value: "CANCELLED", label: t("common.status.cancelled") },
] as const;

const PUBLICATION_STATUS_OPTIONS = [
  { value: "DRAFT", label: t("common.status.draft") },
  { value: "PUBLISHED", label: t("common.status.published") },
] as const;

type FilterOption = ReadonlyArray<{ value: string; label: string }>;

type EventFiltersProps = {
  q: string;
  dateFrom: string;
  dateTo: string;
  status: string[];
  publicationStatus: string[];
};

type OpenDropdown = "date" | "status" | "publicationStatus" | null;

function getMultiSelectLabel(selected: string[], options: FilterOption) {
  if (!selected.length) return t("admin.events.filter.all");
  if (selected.length === 1) return options.find((option) => option.value === selected[0])?.label ?? selected[0];
  return formatText("admin.events.filter.selectedCount", { count: String(selected.length) });
}

function getDateRangeLabel(dateFrom: string, dateTo: string) {
  if (dateFrom && dateTo) return `${dateFrom} - ${dateTo}`;
  if (dateFrom) return formatText("admin.events.filter.startFrom", { date: dateFrom });
  if (dateTo) return formatText("admin.events.filter.until", { date: dateTo });
  return t("admin.events.filter.all");
}

export function EventFilters({ q, dateFrom, dateTo, status, publicationStatus }: EventFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filtersRef = useRef<HTMLDivElement>(null);
  const [, startTransition] = useTransition();
  const [query, setQuery] = useState(q);
  const [pendingDateFrom, setPendingDateFrom] = useState(dateFrom);
  const [pendingDateTo, setPendingDateTo] = useState(dateTo);
  const [selectedStatus, setSelectedStatus] = useState(status);
  const [selectedPublicationStatus, setSelectedPublicationStatus] = useState(publicationStatus);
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

  const setMultiValue = useCallback(
    (key: "status" | "publicationStatus", values: string[]) => {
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
      if (!filtersRef.current?.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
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
    <div ref={filtersRef} className="card flex flex-wrap gap-3 p-4">
      <div className="grid min-w-[240px] flex-[1.4] gap-1.5">
        <label className="text-xs font-bold tracking-[0.16em] uppercase" htmlFor="q">
          {t("admin.events.filter.search")}
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            className="input input-with-leading-icon min-h-10 rounded-lg py-2 pr-3 text-sm"
            id="q"
            name="q"
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("admin.events.filter.searchPlaceholder")}
            value={query}
          />
        </div>
      </div>

      <div className="grid min-w-[230px] flex-1 gap-1.5">
        <label className="text-xs font-bold tracking-[0.16em] uppercase">
          {t("admin.events.filter.dateRange")}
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
                  {t("admin.events.filter.dateFrom")}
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
                  {t("admin.events.filter.dateTo")}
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
                size="sm"
                type="button"
                variant="primary"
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
              >
                {t("admin.events.filter.applyDate")}
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid min-w-[180px] flex-1 gap-1.5">
        <label className="text-xs font-bold tracking-[0.16em] uppercase">
          {t("admin.events.eventStatus")}
        </label>
        <div className="relative">
          <button
            aria-expanded={openDropdown === "status"}
            className="input flex min-h-10 cursor-pointer items-center justify-between rounded-lg py-2 text-left text-sm"
            onClick={() => setOpenDropdown((current) => (current === "status" ? null : "status"))}
            type="button"
          >
            <span>{getMultiSelectLabel(selectedStatus, EVENT_STATUS_OPTIONS)}</span>
            <span className={openDropdown === "status" ? "subtle rotate-180 text-xs transition" : "subtle text-xs transition"}>
              ▾
            </span>
          </button>
          {openDropdown === "status" ? (
            <div className="card absolute top-[calc(100%+0.5rem)] left-0 z-20 grid min-w-full gap-2 p-3">
              {EVENT_STATUS_OPTIONS.map((option) => (
                <label key={option.value} className="flex items-center gap-2 text-sm font-medium">
                  <input
                    checked={selectedStatus.includes(option.value)}
                    onChange={(event) => {
                      const nextValues = event.target.checked
                        ? [...selectedStatus, option.value]
                        : selectedStatus.filter((value) => value !== option.value);
                      setSelectedStatus(nextValues);
                      setMultiValue("status", nextValues);
                    }}
                    type="checkbox"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid min-w-[180px] flex-1 gap-1.5">
        <label className="text-xs font-bold tracking-[0.16em] uppercase">
          {t("admin.events.publicationStatus")}
        </label>
        <div className="relative">
          <button
            aria-expanded={openDropdown === "publicationStatus"}
            className="input flex min-h-10 cursor-pointer items-center justify-between rounded-lg py-2 text-left text-sm"
            onClick={() => setOpenDropdown((current) => (current === "publicationStatus" ? null : "publicationStatus"))}
            type="button"
          >
            <span>{getMultiSelectLabel(selectedPublicationStatus, PUBLICATION_STATUS_OPTIONS)}</span>
            <span
              className={
                openDropdown === "publicationStatus" ? "subtle rotate-180 text-xs transition" : "subtle text-xs transition"
              }
            >
              ▾
            </span>
          </button>
          {openDropdown === "publicationStatus" ? (
            <div className="card absolute top-[calc(100%+0.5rem)] left-0 z-20 grid min-w-full gap-2 p-3">
              {PUBLICATION_STATUS_OPTIONS.map((option) => (
                <label key={option.value} className="flex items-center gap-2 text-sm font-medium">
                  <input
                    checked={selectedPublicationStatus.includes(option.value)}
                    onChange={(event) => {
                      const nextValues = event.target.checked
                        ? [...selectedPublicationStatus, option.value]
                        : selectedPublicationStatus.filter((value) => value !== option.value);
                      setSelectedPublicationStatus(nextValues);
                      setMultiValue("publicationStatus", nextValues);
                    }}
                    type="checkbox"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
