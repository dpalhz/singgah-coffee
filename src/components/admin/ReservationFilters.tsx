"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import type { Room } from "@prisma/client";
import { CalendarDays, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { formatText, statusLabel, t } from "@/lib/i18n";

const SEARCH_DEBOUNCE_MS = 450;

const STATUS_OPTIONS = ["NEW", "CONTACTED", "CONFIRMED", "CANCELLED", "COMPLETED"] as const;
const MODE_OPTIONS = ["SHARED", "PRIVATE", "CUSTOM"] as const;

type ReservationFiltersProps = {
  q: string;
  dateFrom: string;
  dateTo: string;
  status: string[];
  bookingMode: string[];
  roomIds: string[];
  rooms: Pick<Room, "id" | "name">[];
};

type OpenDropdown = "date" | "status" | "bookingMode" | "room" | null;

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

function getDateRangeLabel(dateFrom: string, dateTo: string) {
  if (dateFrom && dateTo) return `${dateFrom} - ${dateTo}`;
  if (dateFrom) return formatText("admin.events.filter.startFrom", { date: dateFrom });
  if (dateTo) return formatText("admin.events.filter.until", { date: dateTo });
  return t("admin.events.filter.all");
}

function getBookingModeLabel(mode: string) {
  if (mode === "PRIVATE") return "Full / privat";
  if (mode === "CUSTOM") return "Custom admin";
  return "Sharing seat";
}

export function ReservationFilters({
  q,
  dateFrom,
  dateTo,
  status,
  bookingMode,
  roomIds,
  rooms,
}: ReservationFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filtersRef = useRef<HTMLDivElement>(null);
  const [, startTransition] = useTransition();
  const [query, setQuery] = useState(q);
  const [pendingDateFrom, setPendingDateFrom] = useState(dateFrom);
  const [pendingDateTo, setPendingDateTo] = useState(dateTo);
  const [selectedStatus, setSelectedStatus] = useState(status);
  const [selectedMode, setSelectedMode] = useState(bookingMode);
  const [selectedRooms, setSelectedRooms] = useState(roomIds);
  const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null);

  const statusOptions = STATUS_OPTIONS.map((value) => ({ value, label: statusLabel(value) }));
  const modeOptions = MODE_OPTIONS.map((value) => ({ value, label: getBookingModeLabel(value) }));
  const roomOptions = rooms.map((room) => ({ value: room.id, label: room.name }));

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
    (key: "status" | "bookingMode" | "room", values: string[]) => {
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
    <div ref={filtersRef} className="card flex flex-wrap gap-3 p-4">
      <div className="grid min-w-[240px] flex-[1.4] gap-1.5">
        <label className="text-xs font-bold tracking-[0.16em] uppercase" htmlFor="reservation-q">
          Cari
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            className="input input-with-leading-icon min-h-10 rounded-lg py-2 pr-3 text-sm"
            id="reservation-q"
            name="q"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama, nomor, catatan, atau ruangan"
            value={query}
          />
        </div>
      </div>

      <div className="grid min-w-[230px] flex-1 gap-1.5">
        <label className="text-xs font-bold tracking-[0.16em] uppercase">Tanggal</label>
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
              <input
                className="input min-h-10 rounded-lg py-2 text-sm"
                onChange={(event) => setPendingDateFrom(event.target.value)}
                type="date"
                value={pendingDateFrom}
              />
              <input
                className="input min-h-10 rounded-lg py-2 text-sm"
                onChange={(event) => setPendingDateTo(event.target.value)}
                type="date"
                value={pendingDateTo}
              />
              <Button
                onClick={() => {
                  replaceFilters((params) => {
                    pendingDateFrom
                      ? params.set("dateFrom", pendingDateFrom)
                      : params.delete("dateFrom");
                    pendingDateTo ? params.set("dateTo", pendingDateTo) : params.delete("dateTo");
                  });
                  setOpenDropdown(null);
                }}
                size="sm"
                type="button"
                variant="primary"
              >
                Terapkan tanggal
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      <FilterDropdown
        label="Status"
        open={openDropdown === "status"}
        setOpen={() => setOpenDropdown((current) => (current === "status" ? null : "status"))}
        value={getMultiSelectLabel(selectedStatus, statusOptions)}
      >
        {statusOptions.map((option) => (
          <FilterCheckbox
            checked={selectedStatus.includes(option.value)}
            key={option.value}
            label={option.label}
            onChange={(checked) => {
              const next = checked
                ? [...selectedStatus, option.value]
                : selectedStatus.filter((value) => value !== option.value);
              setSelectedStatus(next);
              setMultiValue("status", next);
            }}
          />
        ))}
      </FilterDropdown>

      <FilterDropdown
        label="Mode"
        open={openDropdown === "bookingMode"}
        setOpen={() =>
          setOpenDropdown((current) => (current === "bookingMode" ? null : "bookingMode"))
        }
        value={getMultiSelectLabel(selectedMode, modeOptions)}
      >
        {modeOptions.map((option) => (
          <FilterCheckbox
            checked={selectedMode.includes(option.value)}
            key={option.value}
            label={option.label}
            onChange={(checked) => {
              const next = checked
                ? [...selectedMode, option.value]
                : selectedMode.filter((value) => value !== option.value);
              setSelectedMode(next);
              setMultiValue("bookingMode", next);
            }}
          />
        ))}
      </FilterDropdown>

      <FilterDropdown
        label="Ruangan"
        open={openDropdown === "room"}
        setOpen={() => setOpenDropdown((current) => (current === "room" ? null : "room"))}
        value={getMultiSelectLabel(selectedRooms, roomOptions)}
      >
        {roomOptions.length ? (
          roomOptions.map((option) => (
            <FilterCheckbox
              checked={selectedRooms.includes(option.value)}
              key={option.value}
              label={option.label}
              onChange={(checked) => {
                const next = checked
                  ? [...selectedRooms, option.value]
                  : selectedRooms.filter((value) => value !== option.value);
                setSelectedRooms(next);
                setMultiValue("room", next);
              }}
            />
          ))
        ) : (
          <p className="subtle text-sm">Belum ada ruangan.</p>
        )}
      </FilterDropdown>
    </div>
  );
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
          <span
            className={open ? "subtle rotate-180 text-xs transition" : "subtle text-xs transition"}
          >
            ▾
          </span>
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

function FilterCheckbox({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm font-medium">
      <input
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
      <span>{label}</span>
    </label>
  );
}
