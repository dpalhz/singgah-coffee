import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import type { LiveMusicScheduleType, ScheduleStatus } from "@prisma/client";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  DoorOpen,
  Megaphone,
  Music4,
  ReceiptText,
  Sparkles,
  Ticket,
  Utensils,
  UsersRound,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { DashboardEventCalendar } from "@/components/admin/DashboardEventCalendar";
import { StatusBadge, getStatusVariant } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { adminReturnHref } from "@/lib/admin-navigation";
import {
  ADMIN_ACTIVE_RESERVATION_STATUSES,
  ADMIN_ACTIVE_SCHEDULE_STATUSES,
  ADMIN_DASHBOARD_WEEKDAY_COLUMNS,
} from "@/lib/constants/admin-pages";
import {
  DASHBOARD_ACTIVE_EVENT_STATUSES,
  getDashboardCalendarEvents,
} from "@/lib/dashboard-calendar";
import { db } from "@/lib/db";
import { formatDate, formatEventTimeRange } from "@/lib/format";
import { formatRupiah } from "@/lib/expenses";
import { formatText, statusLabel, t } from "@/lib/i18n";
import { requirePagePermission } from "@/lib/rbac-page";
import { bookingModeLabel } from "@/lib/reservations";

export default async function Dashboard() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.dashboard.view);
  if (denied) return denied;
  const today = startOfDay(new Date());
  const tomorrow = addDays(today, 1);
  const nextWeek = addDays(today, 7);
  const expenseMonthStart = new Date(Date.UTC(today.getFullYear(), today.getMonth(), 1));
  const expenseNextMonth = new Date(Date.UTC(today.getFullYear(), today.getMonth() + 1, 1));

  const [
    menu,
    soldout,
    scheduledMusic,
    routineMusicCount,
    upcomingEventsCount,
    draftEvents,
    newReservations,
    confirmedToday,
    activePromos,
    availableRooms,
    totalRooms,
    calendarInitialData,
    nextSevenDayEvents,
    upcomingEvents,
    routineMusic,
    specialMusic,
    activeReservations,
    promoList,
    currentMonthExpenses,
  ] = await Promise.all([
    db.menuItem.count(),
    db.menuItem.count({ where: { isAvailable: false } }),
    db.liveMusicSchedule.count({ where: { status: "SCHEDULED" } }),
    db.liveMusicSchedule.count({ where: { status: "SCHEDULED", scheduleType: "ROUTINE" } }),
    db.event.count({ where: { status: { in: DASHBOARD_ACTIVE_EVENT_STATUSES } } }),
    db.event.count({ where: { publicationStatus: "DRAFT" } }),
    db.reservationRequest.count({ where: { status: "NEW" } }),
    db.reservationRequest.count({
      where: { status: "CONFIRMED", reservationDate: { gte: today, lt: tomorrow } },
    }),
    db.promo.count({ where: { isActive: true } }),
    db.room.count({ where: { isAvailable: true } }),
    db.room.count(),
    getDashboardCalendarEvents(today),
    db.event.count({
      where: {
        eventDate: { gte: today, lt: nextWeek },
        status: { in: DASHBOARD_ACTIVE_EVENT_STATUSES },
      },
    }),
    db.event.findMany({
      where: { eventDate: { gte: today }, status: { in: DASHBOARD_ACTIVE_EVENT_STATUSES } },
      orderBy: [{ eventDate: "asc" }, { startTime: "asc" }],
      select: {
        id: true,
        title: true,
        eventDate: true,
        startTime: true,
        endTime: true,
        location: true,
        status: true,
        isFeatured: true,
      },
      take: 8,
    }),
    db.liveMusicSchedule.findMany({
      where: { scheduleType: "ROUTINE", status: { in: ADMIN_ACTIVE_SCHEDULE_STATUSES } },
      orderBy: [{ weekday: "asc" }, { startTime: "asc" }],
      select: {
        id: true,
        performerName: true,
        genre: true,
        weekday: true,
        startTime: true,
        endTime: true,
        isFeatured: true,
        scheduleType: true,
        status: true,
      },
      take: 80,
    }),
    db.liveMusicSchedule.findMany({
      where: {
        scheduleType: "SPECIAL",
        status: { in: ADMIN_ACTIVE_SCHEDULE_STATUSES },
        scheduleDate: { gte: today },
      },
      orderBy: [{ scheduleDate: "asc" }, { startTime: "asc" }],
      select: {
        id: true,
        performerName: true,
        genre: true,
        scheduleDate: true,
        startTime: true,
        endTime: true,
        isFeatured: true,
        scheduleType: true,
        status: true,
      },
      take: 6,
    }),
    db.reservationRequest.findMany({
      where: { status: { in: ADMIN_ACTIVE_RESERVATION_STATUSES } },
      orderBy: [{ reservationDate: "asc" }, { reservationTime: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        customerName: true,
        reservationDate: true,
        reservationTime: true,
        peopleCount: true,
        bookingMode: true,
        status: true,
        room: { select: { name: true } },
      },
      take: 8,
    }),
    db.promo.findMany({
      where: { isActive: true },
      orderBy: [{ endDate: "asc" }, { createdAt: "desc" }],
      select: { id: true, title: true, startDate: true, endDate: true },
      take: 4,
    }),
    db.expense.aggregate({
      where: { expenseDate: { gte: expenseMonthStart, lt: expenseNextMonth } },
      _sum: { amount: true },
      _count: { id: true },
    }),
  ]);

  const metricCards = [
    {
      label: t("admin.dashboard.metric.newReservations"),
      value: newReservations,
      detail: formatText("admin.dashboard.metric.confirmedToday", {
        count: String(confirmedToday),
      }),
      href: "/admin/reservations?status=NEW",
      icon: UsersRound,
      tone: "warning",
    },
    {
      label: t("admin.dashboard.metric.activeEvents"),
      value: upcomingEventsCount,
      detail: formatText("admin.dashboard.metric.nextSevenDays", {
        count: String(nextSevenDayEvents),
      }),
      href: "/admin/events?status=UPCOMING&status=ONGOING",
      icon: CalendarDays,
      tone: "info",
    },
    {
      label: t("admin.dashboard.metric.liveMusic"),
      value: scheduledMusic,
      detail: formatText("admin.dashboard.metric.routineSchedule", {
        count: String(routineMusicCount),
      }),
      href: "/admin/live-music?status=SCHEDULED",
      icon: Music4,
      tone: "accent",
    },
    {
      label: t("admin.dashboard.metric.availableRooms"),
      value: `${availableRooms}/${totalRooms}`,
      detail: t("admin.dashboard.metric.roomInventory"),
      href: "/admin/rooms",
      icon: DoorOpen,
      tone: "success",
    },
    {
      label: t("admin.dashboard.soldOut"),
      value: soldout,
      detail: formatText("admin.dashboard.metric.menuItems", { count: String(menu) }),
      href: "/admin/menu?availability=soldout",
      icon: Utensils,
      tone: soldout ? "danger" : "success",
    },
    {
      label: t("admin.dashboard.metric.activePromos"),
      value: activePromos,
      detail: formatText("admin.dashboard.metric.draftEvents", { count: String(draftEvents) }),
      href: "/admin/menu",
      icon: Megaphone,
      tone: "neutral",
    },
    {
      label: t("admin.expenses.metric.total"),
      value: formatRupiah(Number(currentMonthExpenses._sum.amount ?? 0)),
      detail: formatText("admin.expenses.dashboard.currentMonthDetail", {
        count: String(currentMonthExpenses._count.id),
      }),
      href: "/admin/expenses",
      icon: ReceiptText,
      tone: "accent",
    },
  ];

  return (
    <AdminShell title={t("admin.dashboard.title")}>
      <div className="grid gap-6">
        <section className="card overflow-hidden">
          <div className="grid gap-6 p-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="text-xs font-black tracking-[0.18em] text-[var(--muted)] uppercase">
                {t("admin.dashboard.commandCenter")}
              </p>
              <h2 className="mt-2 text-2xl leading-tight font-black md:text-4xl">
                {t("admin.dashboard.headline")}
              </h2>
              <p className="subtle mt-3 max-w-3xl leading-7">{t("admin.dashboard.description")}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button href="/admin/events/new" size="sm" variant="primary">
                {t("admin.dashboard.createEvent")}
              </Button>
              <Button href="/admin/live-music/new" size="sm" variant="secondary">
                {t("admin.dashboard.scheduleMusic")}
              </Button>
              <Button href="/admin/reservations" size="sm" variant="secondary">
                {t("admin.dashboard.reservationQueue")}
              </Button>
            </div>
          </div>
        </section>

        <section className="grid min-w-0 [grid-template-columns:repeat(auto-fit,minmax(13.5rem,1fr))] gap-4">
          {metricCards.map((card) => (
            <Link
              className="card group relative flex min-h-36 min-w-0 flex-col justify-between overflow-hidden p-5 pr-20 transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
              href={card.href}
              key={card.label}
            >
              <MetricIcon floating icon={card.icon} tone={card.tone} />
              <p className="subtle max-w-36 text-xs leading-5 font-black tracking-[0.14em] uppercase">
                {card.label}
              </p>
              <div>
                <p className="mt-6 text-4xl font-black">{card.value}</p>
                <p className="subtle mt-2 text-sm font-bold">{card.detail}</p>
              </div>
            </Link>
          ))}
        </section>

        <section className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(20rem,.65fr)]">
          <div className="card min-w-0 p-5">
            <DashboardEventCalendar initialData={calendarInitialData} />
          </div>

          <div className="grid min-w-0 gap-6">
            <Panel
              title={t("admin.dashboard.nextEvents.title")}
              eyebrow={t("admin.dashboard.nextEvents.eyebrow")}
              href="/admin/events"
            >
              <div className="grid gap-2">
                {upcomingEvents.length ? (
                  upcomingEvents.map((event) => (
                    <Link
                      className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 transition hover:border-[var(--accent)]"
                      href={adminReturnHref(`/admin/events/${event.id}`)}
                      key={event.id}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-black">{event.title}</p>
                          <p className="subtle mt-1 text-sm">
                            {formatDate(event.eventDate)}
                            {event.startTime ? ` · ${event.startTime}` : ""}
                          </p>
                        </div>
                        {event.isFeatured ? (
                          <StatusBadge variant="accent">
                            {t("admin.dashboard.common.featured")}
                          </StatusBadge>
                        ) : null}
                      </div>
                      {event.location ? (
                        <p className="subtle mt-2 text-sm">{event.location}</p>
                      ) : null}
                    </Link>
                  ))
                ) : (
                  <EmptyState text={t("admin.dashboard.nextEvents.empty")} />
                )}
              </div>
            </Panel>

            <Panel
              title={t("admin.dashboard.reservations.title")}
              eyebrow={t("admin.dashboard.reservations.eyebrow")}
              href="/admin/reservations"
            >
              <div className="grid gap-2">
                {activeReservations.length ? (
                  activeReservations.map((reservation) => (
                    <Link
                      className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 transition hover:border-[var(--accent)]"
                      href={adminReturnHref(`/admin/reservations/${reservation.id}`)}
                      key={reservation.id}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-black">{reservation.customerName}</p>
                        <StatusBadge dot variant={getStatusVariant(reservation.status)}>
                          {statusLabel(reservation.status)}
                        </StatusBadge>
                      </div>
                      <p className="subtle mt-1 text-sm">
                        {formatDate(reservation.reservationDate)} · {reservation.reservationTime}
                      </p>
                      <p className="mt-2 text-sm font-bold">
                        {reservation.room?.name || t("admin.dashboard.reservations.flexible")} ·{" "}
                        {bookingModeLabel(reservation.bookingMode)} ·{" "}
                        {formatText("admin.dashboard.reservations.pax", {
                          count: String(reservation.peopleCount),
                        })}
                      </p>
                    </Link>
                  ))
                ) : (
                  <EmptyState text={t("admin.dashboard.reservations.empty")} />
                )}
              </div>
            </Panel>
          </div>
        </section>

        <section className="grid min-w-0 gap-6">
          <div className="card min-w-0 p-5">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-black tracking-[0.18em] text-[var(--muted)] uppercase">
                  {t("admin.dashboard.liveMusic.eyebrow")}
                </p>
                <h2 className="mt-2 text-xl font-black">{t("admin.dashboard.liveMusic.title")}</h2>
              </div>
              <Button href="/admin/live-music" size="sm" variant="secondary">
                {t("admin.dashboard.liveMusic.manage")}
              </Button>
            </div>
            <LiveMusicWeekMatrix schedules={routineMusic} />
          </div>

          <div className="grid min-w-0 gap-6 xl:grid-cols-2">
            <Panel
              title={t("admin.dashboard.specialMusic.title")}
              eyebrow={t("admin.dashboard.specialMusic.eyebrow")}
              href="/admin/live-music"
            >
              <div className="grid gap-2">
                {specialMusic.length ? (
                  specialMusic.map((schedule) => (
                    <Link
                      className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 transition hover:border-[var(--accent)]"
                      href={adminReturnHref(`/admin/live-music/${schedule.id}`)}
                      key={schedule.id}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-black">{schedule.performerName}</p>
                          <p className="subtle mt-1 text-sm">
                            {schedule.scheduleDate ? formatDate(schedule.scheduleDate) : "-"}
                            {schedule.startTime ? ` · ${schedule.startTime}` : ""}
                          </p>
                        </div>
                        {schedule.isFeatured ? (
                          <StatusBadge variant="accent">
                            {t("admin.dashboard.common.featured")}
                          </StatusBadge>
                        ) : null}
                      </div>
                      {schedule.genre ? (
                        <p className="subtle mt-2 text-sm">{schedule.genre}</p>
                      ) : null}
                    </Link>
                  ))
                ) : (
                  <EmptyState text={t("admin.dashboard.specialMusic.empty")} />
                )}
              </div>
            </Panel>

            <Panel
              title={t("admin.dashboard.ops.title")}
              eyebrow={t("admin.dashboard.ops.eyebrow")}
            >
              <div className="grid gap-3">
                <Signal
                  icon={soldout ? AlertTriangle : CheckCircle2}
                  label={
                    soldout
                      ? t("admin.dashboard.ops.menuSoldOut")
                      : t("admin.dashboard.ops.menuSafe")
                  }
                  value={formatText("admin.dashboard.ops.itemCount", {
                    count: String(soldout),
                  })}
                  variant={soldout ? "warning" : "success"}
                />
                <Signal
                  icon={DoorOpen}
                  label={t("admin.dashboard.ops.activeRooms")}
                  value={formatText("admin.dashboard.ops.roomCount", {
                    available: String(availableRooms),
                    total: String(totalRooms),
                  })}
                  variant="info"
                />
                <Signal
                  icon={Sparkles}
                  label={t("admin.dashboard.metric.activePromos")}
                  value={formatText("admin.dashboard.ops.activePromoCount", {
                    count: String(activePromos),
                  })}
                  variant="accent"
                />
                {promoList.map((promo) => (
                  <div
                    className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4"
                    key={promo.id}
                  >
                    <p className="text-sm font-black">{promo.title}</p>
                    <p className="subtle mt-1 text-xs">
                      {promo.startDate
                        ? formatDate(promo.startDate)
                        : t("admin.dashboard.ops.flexibleStart")}
                      {" - "}
                      {promo.endDate
                        ? formatDate(promo.endDate)
                        : t("admin.dashboard.ops.noEndDate")}
                    </p>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}

function LiveMusicWeekMatrix({ schedules }: { schedules: Array<RoutineSchedule> }) {
  const timeSlots = Array.from(
    new Set(schedules.map((schedule) => schedule.startTime).filter(Boolean) as string[]),
  ).sort();

  if (!timeSlots.length) return <EmptyState text={t("admin.dashboard.liveMusic.empty")} />;

  return (
    <div className="max-w-full overflow-x-auto">
      <div className="min-w-[760px]">
        <div className="grid grid-cols-[5.5rem_repeat(7,minmax(7rem,1fr))] gap-2">
          <div />
          {ADMIN_DASHBOARD_WEEKDAY_COLUMNS.map((day) => (
            <div className="rounded-xl bg-[var(--surface)] px-3 py-2 text-center" key={day.value}>
              <p className="text-sm font-black">{t(day.labelKey)}</p>
            </div>
          ))}
          {timeSlots.map((slot) => (
            <div className="contents" key={slot}>
              <div className="flex items-start gap-2 pt-3 text-sm font-black text-[var(--muted)]">
                <Clock3 className="mt-0.5 h-4 w-4" />
                {slot}
              </div>
              {ADMIN_DASHBOARD_WEEKDAY_COLUMNS.map((day) => {
                const daySchedules = schedules.filter(
                  (schedule) => schedule.weekday === day.value && schedule.startTime === slot,
                );

                return (
                  <div
                    className="min-h-24 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-2"
                    key={`${slot}-${day.value}`}
                  >
                    {daySchedules.map((schedule) => (
                      <Link
                        className="block rounded-lg bg-[var(--card)] p-3 text-sm transition hover:text-[var(--accent)]"
                        href={adminReturnHref(`/admin/live-music/${schedule.id}`)}
                        key={schedule.id}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-black">{schedule.performerName}</p>
                          {schedule.isFeatured ? (
                            <Ticket className="h-4 w-4 text-[var(--accent)]" />
                          ) : null}
                        </div>
                        <p className="subtle mt-1 text-xs">
                          {formatEventTimeRange(schedule.startTime, schedule.endTime)}
                        </p>
                        {schedule.genre ? (
                          <p className="mt-2 text-xs font-bold text-[var(--accent)]">
                            {schedule.genre}
                          </p>
                        ) : null}
                      </Link>
                    ))}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Panel({
  children,
  eyebrow,
  href,
  title,
}: {
  children: React.ReactNode;
  eyebrow: string;
  href?: string;
  title: string;
}) {
  return (
    <div className="card p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black tracking-[0.18em] text-[var(--muted)] uppercase">
            {eyebrow}
          </p>
          <h2 className="mt-2 text-xl font-black">{title}</h2>
        </div>
        {href ? (
          <Button href={href} size="sm" variant="secondary">
            {t("admin.dashboard.common.view")}
          </Button>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function MetricIcon({
  floating,
  icon: Icon,
  tone,
}: {
  floating?: boolean;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
}) {
  const toneClass =
    tone === "danger"
      ? "bg-[color-mix(in_srgb,var(--danger)_14%,var(--card))] text-[var(--danger-ink)]"
      : tone === "warning"
        ? "bg-[color-mix(in_srgb,#f59e0b_18%,var(--card))] text-[color-mix(in_srgb,#f59e0b_80%,var(--foreground))]"
        : tone === "success"
          ? "bg-[color-mix(in_srgb,var(--success)_14%,var(--card))] text-[var(--success-ink)]"
          : tone === "info"
            ? "bg-[color-mix(in_srgb,#0ea5e9_16%,var(--card))] text-[color-mix(in_srgb,#0ea5e9_80%,var(--foreground))]"
            : "bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]";

  return (
    <span
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${toneClass} ${
        floating ? "absolute top-5 right-5" : ""
      }`}
    >
      <Icon className="h-5 w-5" />
    </span>
  );
}

function Signal({
  icon: Icon,
  label,
  value,
  variant,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  variant: "success" | "warning" | "info" | "accent";
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
      <div className="flex items-center gap-3">
        <MetricIcon icon={Icon} tone={variant} />
        <p className="text-sm font-bold">{label}</p>
      </div>
      <StatusBadge variant={variant}>{value}</StatusBadge>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--surface)] p-5 text-sm font-bold text-[var(--muted)]">
      {text}
    </div>
  );
}

type RoutineSchedule = {
  id: string;
  performerName: string;
  genre: string | null;
  weekday: number | null;
  startTime: string | null;
  endTime: string | null;
  isFeatured: boolean;
  scheduleType: LiveMusicScheduleType;
  status: ScheduleStatus;
};

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}
