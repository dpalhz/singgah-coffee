import type { Prisma, ScheduleStatus } from "@prisma/client";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ImageIcon,
  Music4,
  Plus,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { LiveMusicFilters } from "@/components/admin/LiveMusicFilters";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { Table, TBody, Td, THead, Th, Tr } from "@/components/ui/Table";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { formatText, statusLabel, t } from "@/lib/i18n";
import { cancelSchedule, finishSchedule, restoreSchedule } from "./actions";

const PAGE_SIZE = 8;
const WEEKDAY_LABEL_KEYS = {
  0: "admin.music.weekday.0",
  1: "admin.music.weekday.1",
  2: "admin.music.weekday.2",
  3: "admin.music.weekday.3",
  4: "admin.music.weekday.4",
  5: "admin.music.weekday.5",
  6: "admin.music.weekday.6",
} as const;

function hasTimeOverlap(
  startTime: string | null,
  endTime: string | null,
  otherStartTime: string | null,
  otherEndTime: string | null,
) {
  if (!startTime || !endTime || !otherStartTime || !otherEndTime) return false;
  return startTime < otherEndTime && endTime > otherStartTime;
}

function weekdayLabel(weekday: number | null) {
  if (weekday === null || weekday < 0 || weekday > 6) return "-";
  return t(WEEKDAY_LABEL_KEYS[weekday as keyof typeof WEEKDAY_LABEL_KEYS]);
}

function getValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function buildPageHref(page: number, filters: Record<string, string | undefined>) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });

  params.set("page", String(page));
  return `/admin/live-music?${params.toString()}`;
}

function statusBadgeClass(status: ScheduleStatus) {
  if (status === "SCHEDULED") {
    return "bg-[color-mix(in_srgb,#15803d_12%,white)] text-[#166534]";
  }

  if (status === "CANCELLED") {
    return "bg-[color-mix(in_srgb,#dc2626_12%,white)] text-[#991b1b]";
  }

  return "bg-[color-mix(in_srgb,var(--muted)_14%,white)] text-[var(--muted)]";
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = getValue(params.q)?.trim() || "";
  const status = getValue(params.status) || "";
  const dateFrom = getValue(params.dateFrom) || "";
  const dateTo = getValue(params.dateTo) || "";
  const currentPage = Math.max(Number(getValue(params.page) || "1") || 1, 1);

  const andFilters: Prisma.LiveMusicScheduleWhereInput[] = [];

  if (q) {
    andFilters.push({
      OR: [
        { performerName: { contains: q, mode: "insensitive" } },
        { genre: { contains: q, mode: "insensitive" } },
      ],
    });
  }

  if (status === "SCHEDULED" || status === "CANCELLED" || status === "FINISHED") {
    andFilters.push({ status });
  }

  if (dateFrom || dateTo) {
    andFilters.push({
      OR: [
        { scheduleType: "ROUTINE" },
        {
          scheduleType: "SPECIAL",
          scheduleDate: {
            ...(dateFrom ? { gte: new Date(`${dateFrom}T00:00:00.000Z`) } : {}),
            ...(dateTo ? { lte: new Date(`${dateTo}T23:59:59.999Z`) } : {}),
          },
        },
      ],
    });
  }

  const where: Prisma.LiveMusicScheduleWhereInput = andFilters.length
    ? { AND: andFilters }
    : {};

  const [totalItems, scheduledCount, cancelledCount, finishedCount, featuredCount, activeRoutines] =
    await Promise.all([
      db.liveMusicSchedule.count({ where }),
      db.liveMusicSchedule.count({ where: { status: "SCHEDULED" } }),
      db.liveMusicSchedule.count({ where: { status: "CANCELLED" } }),
      db.liveMusicSchedule.count({ where: { status: "FINISHED" } }),
      db.liveMusicSchedule.count({ where: { isFeatured: true } }),
      db.liveMusicSchedule.findMany({
        where: { scheduleType: "ROUTINE", status: "SCHEDULED" },
        select: {
          id: true,
          performerName: true,
          weekday: true,
          startTime: true,
          endTime: true,
        },
      }),
    ]);

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const schedules = await db.liveMusicSchedule.findMany({
    where,
    orderBy: [{ status: "asc" }, { scheduleType: "asc" }, { weekday: "asc" }, { scheduleDate: "asc" }],
    skip: (safePage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });
  const filters = { q, status, dateFrom, dateTo };
  const visiblePages = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (page) => Math.abs(page - safePage) <= 2 || page === 1 || page === totalPages,
  );

  return (
    <AdminShell title={t("admin.music.title")}>
      <Stagger className="grid gap-4 md:grid-cols-4">
        {[
          { label: t("admin.music.stats.scheduled"), value: scheduledCount, icon: CalendarDays },
          { label: t("admin.music.stats.featured"), value: featuredCount, icon: Music4 },
          { label: t("admin.music.stats.finished"), value: finishedCount, icon: CheckCircle2 },
          { label: t("admin.music.stats.cancelled"), value: cancelledCount, icon: XCircle },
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
          <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <p className="subtle text-xs font-black tracking-[0.18em] uppercase">
                {t("admin.music.section.schedule")}
              </p>
              <h2 className="mt-2 text-xl font-black">{t("admin.music.section.title")}</h2>
              <p className="subtle mt-2">{t("admin.music.section.subtitle")}</p>
            </div>
            <Button
              href="/admin/live-music/new"
              prefix={<Plus className="h-4 w-4" />}
              variant="primary"
            >
              {t("admin.music.add")}
            </Button>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="grid gap-4">
            <LiveMusicFilters
              dateFrom={dateFrom}
              dateTo={dateTo}
              key={JSON.stringify(filters)}
              q={q}
              status={status}
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="subtle text-sm">
                {formatText("admin.music.pageInfo", {
                  total: String(totalItems),
                  page: String(safePage),
                  pages: String(totalPages),
                })}
              </p>
            </div>

            <Table tableClassName="min-w-[860px]">
              <THead>
                <Tr className="hover:bg-transparent">
                  <Th>{t("table.performer")}</Th>
                  <Th>{t("admin.music.type")}</Th>
                  <Th>{t("table.date")}</Th>
                  <Th>{t("table.status")}</Th>
                  <Th>{t("table.action")}</Th>
                </Tr>
              </THead>
              <TBody>
                {schedules.length ? (
                  schedules.map((schedule) => {
                    const conflictPerformers =
                      schedule.scheduleType === "SPECIAL" && schedule.scheduleDate
                        ? activeRoutines
                            .filter(
                              (routine) =>
                                routine.id !== schedule.id &&
                                routine.weekday === schedule.scheduleDate!.getUTCDay() &&
                                hasTimeOverlap(
                                  schedule.startTime,
                                  schedule.endTime,
                                  routine.startTime,
                                  routine.endTime,
                                ),
                            )
                            .map((routine) => routine.performerName)
                        : [];
                    const hasRoutineConflict = conflictPerformers.length > 0;

                    return (
                      <Tr key={schedule.id}>
                        <Td>
                          <div className="flex min-w-80 gap-3">
                            <div className="border-line grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border bg-[color-mix(in_srgb,var(--surface)_72%,white)]">
                              {schedule.posterUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  alt=""
                                  className="h-full w-full object-cover"
                                  src={schedule.posterUrl}
                                />
                              ) : (
                                <ImageIcon className="h-5 w-5 text-[var(--muted)]" />
                              )}
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <b>{schedule.performerName}</b>
                                {schedule.isFeatured ? (
                                  <span className="rounded-full bg-[color-mix(in_srgb,var(--accent)_14%,white)] px-2 py-1 text-[10px] font-black text-[var(--accent)] uppercase">
                                    {t("admin.music.featured")}
                                  </span>
                                ) : null}
                                {hasRoutineConflict ? (
                                  <span
                                    className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-black text-amber-700 uppercase"
                                    title={formatText("admin.music.conflictTooltip", {
                                      performers: conflictPerformers.join(", "),
                                    })}
                                  >
                                    {t("admin.music.conflictBadge")}
                                  </span>
                                ) : null}
                              </div>
                              <p className="subtle mt-1">{schedule.genre || t("admin.music.noGenre")}</p>
                            </div>
                          </div>
                        </Td>
                        <Td>
                          <span className="rounded-full bg-[var(--surface)] px-2.5 py-1 text-[10px] font-black uppercase">
                            {schedule.scheduleType === "ROUTINE"
                              ? t("admin.music.type.routine")
                              : t("admin.music.type.special")}
                          </span>
                        </Td>
                        <Td>
                          <b>
                            {schedule.scheduleType === "ROUTINE"
                              ? weekdayLabel(schedule.weekday)
                              : schedule.scheduleDate
                                ? formatDate(schedule.scheduleDate)
                                : "-"}
                          </b>
                          <p className="subtle">
                            {[schedule.startTime, schedule.endTime].filter(Boolean).join(" - ") ||
                              t("admin.music.noTime")}
                          </p>
                        </Td>
                        <Td>
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-black ${statusBadgeClass(schedule.status)}`}
                          >
                            {statusLabel(schedule.status)}
                          </span>
                        </Td>
                        <Td>
                          <div className="flex flex-wrap gap-2">
                            <Button
                              href={`/admin/live-music/${schedule.id}/edit`}
                              size="sm"
                              variant="secondary"
                            >
                              {t("admin.music.edit")}
                            </Button>
                            {schedule.status === "SCHEDULED" ? (
                              <>
                                <form action={finishSchedule.bind(null, schedule.id)}>
                                  <Button size="sm" type="submit" variant="secondary">
                                    {t("admin.music.finish")}
                                  </Button>
                                </form>
                                <form action={cancelSchedule.bind(null, schedule.id)}>
                                  <Button size="sm" type="submit" variant="danger">
                                    {t("admin.music.cancel")}
                                  </Button>
                                </form>
                              </>
                            ) : (
                              <form action={restoreSchedule.bind(null, schedule.id)}>
                                <Button
                                  prefix={<RotateCcw className="h-4 w-4" />}
                                  size="sm"
                                  type="submit"
                                  variant="secondary"
                                >
                                  {t("admin.music.restore")}
                                </Button>
                              </form>
                            )}
                          </div>
                        </Td>
                      </Tr>
                    );
                  })
                ) : (
                  <Tr>
                    <Td colSpan={5}>{t("admin.music.empty")}</Td>
                  </Tr>
                )}
              </TBody>
            </Table>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="subtle text-sm">
                {formatText("admin.music.showing", {
                  from: String((safePage - 1) * PAGE_SIZE + (schedules.length ? 1 : 0)),
                  to: String((safePage - 1) * PAGE_SIZE + schedules.length),
                  total: String(totalItems),
                })}
              </p>
              <div className="flex items-center gap-1.5">
                <Button
                  aria-disabled={safePage <= 1}
                  aria-label={t("admin.music.prev")}
                  className={safePage <= 1 ? "pointer-events-none" : ""}
                  href={buildPageHref(Math.max(1, safePage - 1), filters)}
                  size="icon"
                  variant="secondary"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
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
                  aria-label={t("admin.music.next")}
                  className={safePage >= totalPages ? "pointer-events-none" : ""}
                  href={buildPageHref(Math.min(totalPages, safePage + 1), filters)}
                  size="icon"
                  variant="secondary"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </StaggerItem>
      </Stagger>
    </AdminShell>
  );
}
