"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { adminReturnHref } from "@/lib/admin-navigation";
import type { DashboardCalendarEvent, DashboardCalendarPayload } from "@/lib/dashboard-calendar";
import { formatEventTimeRange } from "@/lib/format";
import { formatText, t } from "@/lib/i18n";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Input } from "@/components/ui/Field";

const WEEKDAY_COLUMNS = [
  { label: t("admin.dashboard.weekday.monShort"), value: 1 },
  { label: t("admin.dashboard.weekday.tueShort"), value: 2 },
  { label: t("admin.dashboard.weekday.wedShort"), value: 3 },
  { label: t("admin.dashboard.weekday.thuShort"), value: 4 },
  { label: t("admin.dashboard.weekday.friShort"), value: 5 },
  { label: t("admin.dashboard.weekday.satShort"), value: 6 },
  { label: t("admin.dashboard.weekday.sunShort"), value: 0 },
];

const monthFormatter = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" });
const dateFormatter = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" });

type DashboardEventCalendarProps = {
  initialData: DashboardCalendarPayload;
};

export function DashboardEventCalendar({ initialData }: DashboardEventCalendarProps) {
  const [data, setData] = useState(initialData);
  const [selectedDate, setSelectedDate] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const month = parseMonth(data.month) ?? startOfMonth(new Date());
  const eventsByDate = useMemo(() => groupEventsByDate(data.events), [data.events]);
  const selectedDateEvents = selectedDate ? (eventsByDate.get(selectedDate) ?? []) : [];
  const monthEventsCount = data.events.length;

  const loadMonth = (nextMonth: string, nextSelectedDate = "") => {
    setError("");
    startTransition(async () => {
      try {
        const response = await fetch(`/admin/dashboard/events?month=${nextMonth}`, {
          credentials: "same-origin",
        });
        if (!response.ok) throw new Error(t("admin.dashboard.calendar.loadError"));
        const payload = (await response.json()) as DashboardCalendarPayload;
        setData(payload);
        setSelectedDate(nextSelectedDate);
      } catch (err) {
        setError(err instanceof Error ? err.message : t("admin.dashboard.calendar.loadError"));
      }
    });
  };

  const handleMonthChange = (nextMonth: string) => {
    if (!nextMonth) return;
    loadMonth(nextMonth);
  };

  const handleDateClick = (date: string) => {
    setSelectedDate(date);
  };

  return (
    <div className="grid gap-4">
      <div className="mb-1 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black tracking-[0.18em] text-[var(--muted)] uppercase">
            {t("admin.dashboard.calendar.eyebrow")}
          </p>
          <h2 className="mt-2 text-xl font-black capitalize">{monthFormatter.format(month)}</h2>
        </div>
        <StatusBadge variant={monthEventsCount >= data.limit ? "warning" : "info"}>
          {monthEventsCount >= data.limit
            ? formatText("admin.dashboard.calendar.monthEventLimit", {
                count: String(data.limit),
              })
            : formatText("admin.dashboard.calendar.monthEventCount", {
                count: String(monthEventsCount),
              })}
        </StatusBadge>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <IconButton
            ariaLabel={t("admin.dashboard.calendar.previousMonth")}
            disabled={isPending}
            icon={<ChevronLeft className="h-4 w-4" />}
            onClick={() => loadMonth(monthInputValue(addMonths(month, -1)))}
          />
          <IconButton
            ariaLabel={t("admin.dashboard.calendar.nextMonth")}
            disabled={isPending}
            icon={<ChevronRight className="h-4 w-4" />}
            onClick={() => loadMonth(monthInputValue(addMonths(month, 1)))}
          />
          <button
            className="inline-flex min-h-9 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-sm font-bold transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50"
            disabled={isPending}
            onClick={() => loadMonth(monthInputValue(new Date()))}
            type="button"
          >
            {t("admin.dashboard.calendar.currentMonth")}
          </button>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <label className="grid gap-1">
            <span className="text-xs font-black text-[var(--muted)] uppercase">
              {t("admin.dashboard.calendar.monthYear")}
            </span>
            <Input
              className="!h-10 !w-40 py-2 text-sm"
              onChange={(event) => handleMonthChange(event.target.value)}
              type="month"
              value={data.month}
            />
          </label>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_35%,var(--line))] bg-[color-mix(in_srgb,var(--danger)_10%,var(--card))] p-4 text-sm font-bold text-[var(--danger-ink)]">
          {error}
        </div>
      ) : null}

      <div className="grid min-w-0 gap-4 2xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="font-black capitalize">{monthFormatter.format(month)}</h3>
            {isPending ? (
              <span className="subtle text-xs font-black">
                {t("admin.dashboard.calendar.updating")}
              </span>
            ) : null}
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-black text-[var(--muted)] uppercase">
            {WEEKDAY_COLUMNS.map((day) => (
              <span key={day.value}>{day.label}</span>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-7 gap-1">
            {getMonthCells(month.getFullYear(), month.getMonth()).map((cell, index) => {
              if (!cell) return <div className="min-h-20 rounded-lg" key={`blank-${index}`} />;

              const key = dateKey(cell);
              const events = eventsByDate.get(key) ?? [];
              const isSelected = selectedDate === key;

              return (
                <button
                  className={`min-h-20 rounded-lg border p-1.5 text-left transition hover:border-[var(--accent)] ${
                    isSelected
                      ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_12%,var(--card))]"
                      : "border-transparent bg-[var(--card)]"
                  }`}
                  key={key}
                  onClick={() => handleDateClick(key)}
                  type="button"
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs font-black">{cell.getDate()}</span>
                    {events.length ? (
                      <span className="rounded-full bg-[var(--accent)] px-1.5 py-0.5 text-[9px] font-black text-[var(--primary-foreground)]">
                        {events.length}
                      </span>
                    ) : null}
                  </div>
                  <div className="grid gap-1">
                    {events.slice(0, 2).map((event) => (
                      <span
                        className="truncate rounded-md bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] px-1.5 py-1 text-[10px] font-bold text-[var(--accent)]"
                        key={event.id}
                        title={event.title}
                      >
                        {event.title}
                      </span>
                    ))}
                    {events.length > 2 ? (
                      <span className="text-[10px] font-bold text-[var(--muted)]">
                        +{events.length - 2} lagi
                      </span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <h3 className="font-black">
            {selectedDate
              ? dateFormatter.format(parseDateKey(selectedDate))
              : t("admin.dashboard.calendar.pickDate")}
          </h3>
          <p className="subtle mt-1 text-sm">
            {selectedDate
              ? formatText("admin.dashboard.calendar.dateEventCount", {
                  count: String(selectedDateEvents.length),
                })
              : t("admin.dashboard.calendar.dateHint")}
          </p>
          <div className="mt-4 grid gap-2">
            {selectedDate ? (
              selectedDateEvents.length ? (
                selectedDateEvents.map((event) => (
                  <Link
                    className="rounded-xl bg-[var(--card)] p-3 transition hover:text-[var(--accent)]"
                    href={adminReturnHref(`/admin/events/${event.id}`)}
                    key={event.id}
                  >
                    <p className="font-black">{event.title}</p>
                    <p className="subtle mt-1 text-xs">
                      {formatEventTimeRange(event.startTime, event.endTime) ||
                        t("admin.dashboard.calendar.noTime")}
                    </p>
                    {event.location ? (
                      <p className="subtle mt-1 text-xs">{event.location}</p>
                    ) : null}
                  </Link>
                ))
              ) : (
                <EmptyState text={t("admin.dashboard.calendar.noEventsOnDate")} />
              )
            ) : (
              <EmptyState text={t("admin.dashboard.calendar.noDateSelected")} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function IconButton({
  ariaLabel,
  disabled,
  icon,
  onClick,
}: {
  ariaLabel: string;
  disabled?: boolean;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={ariaLabel}
      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--card)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50"
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {icon}
    </button>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--surface)] p-5 text-sm font-bold text-[var(--muted)]">
      {text}
    </div>
  );
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, months: number) {
  return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

function monthInputValue(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

function parseMonth(value: string) {
  const [year, month] = value.split("-").map(Number);
  if (!year || !month) return null;
  return new Date(year, month - 1, 1);
}

function parseDateKey(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function groupEventsByDate(events: DashboardCalendarEvent[]) {
  return events.reduce((map, event) => {
    const current = map.get(event.eventDate) ?? [];
    current.push(event);
    map.set(event.eventDate, current);
    return map;
  }, new Map<string, DashboardCalendarEvent[]>());
}

function getMonthCells(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const leadingBlankCount = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<Date | null> = Array.from({ length: leadingBlankCount }, () => null);

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day));
  }

  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
