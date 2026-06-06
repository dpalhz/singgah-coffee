import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import type { Prisma } from "@prisma/client";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ImageIcon,
  Music4,
  Plus,
  XCircle,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ClickableRow } from "@/components/admin/ClickableRow";
import { LiveMusicFilters } from "@/components/admin/LiveMusicFilters";
import { RowActions } from "@/components/admin/RowActions";
import { StatusBadge, getStatusVariant } from "@/components/admin/StatusBadge";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { Table, TBody, Td, THead, Th, Tr } from "@/components/ui/Table";
import { ADMIN_PAGE_SIZE } from "@/lib/constants/admin-pages";
import { LIVE_MUSIC_WEEKDAY_LABEL_KEYS } from "@/lib/constants/live-music";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { formatText, statusLabel, t } from "@/lib/i18n";
import { requirePagePermission } from "@/lib/rbac-page";
import { cancelSchedule, finishSchedule, restoreSchedule } from "./actions";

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
  return t(LIVE_MUSIC_WEEKDAY_LABEL_KEYS[weekday as keyof typeof LIVE_MUSIC_WEEKDAY_LABEL_KEYS]);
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

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.liveMusic.list);
  if (denied) return denied;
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

  const where: Prisma.LiveMusicScheduleWhereInput = andFilters.length ? { AND: andFilters } : {};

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

  const totalPages = Math.max(1, Math.ceil(totalItems / ADMIN_PAGE_SIZE.liveMusic));
  const safePage = Math.min(currentPage, totalPages);
  const schedules = await db.liveMusicSchedule.findMany({
    where,
    orderBy: [
      { status: "asc" },
      { scheduleType: "asc" },
      { weekday: "asc" },
      { scheduleDate: "asc" },
    ],
    skip: (safePage - 1) * ADMIN_PAGE_SIZE.liveMusic,
    take: ADMIN_PAGE_SIZE.liveMusic,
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
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]">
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
                  <Th className="w-12">
                    <input aria-label="Pilih semua" data-select-all="true" type="checkbox" />
                  </Th>
                  <Th>{t("table.performer")}</Th>
                  <Th>{t("admin.music.type")}</Th>
                  <Th>{t("table.date")}</Th>
                  <Th>{t("table.status")}</Th>
                  <Th className="w-12" />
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
                      <ClickableRow href={`/admin/live-music/${schedule.id}`} key={schedule.id}>
                        <Td className="w-12" label="Pilih">
                          <input
                            aria-label={`Pilih ${schedule.performerName}`}
                            name="scheduleIds"
                            type="checkbox"
                            value={schedule.id}
                          />
                        </Td>
                        <Td label={t("table.performer")}>
                          <div className="flex min-w-80 gap-3">
                            <div className="border-line grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border bg-[color-mix(in_srgb,var(--surface)_72%,var(--card))]">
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
                                  <StatusBadge variant="accent">
                                    {t("admin.music.featured")}
                                  </StatusBadge>
                                ) : null}
                                {hasRoutineConflict ? (
                                  <StatusBadge variant="warning">
                                    {t("admin.music.conflictBadge")}
                                  </StatusBadge>
                                ) : null}
                              </div>
                              <p className="subtle mt-1">
                                {schedule.genre || t("admin.music.noGenre")}
                              </p>
                            </div>
                          </div>
                        </Td>
                        <Td label={t("admin.music.type")}>
                          <StatusBadge
                            variant={schedule.scheduleType === "ROUTINE" ? "info" : "accent"}
                          >
                            {schedule.scheduleType === "ROUTINE"
                              ? t("admin.music.type.routine")
                              : t("admin.music.type.special")}
                          </StatusBadge>
                        </Td>
                        <Td label={t("table.date")}>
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
                        <Td label={t("table.status")}>
                          <StatusBadge dot variant={getStatusVariant(schedule.status)}>
                            {statusLabel(schedule.status)}
                          </StatusBadge>
                        </Td>
                        <Td label={t("table.action")}>
                          <RowActions
                            actions={[
                              {
                                label: t("admin.music.edit"),
                                href: `/admin/live-music/${schedule.id}/edit`,
                              },
                              ...(schedule.status === "SCHEDULED"
                                ? [
                                    {
                                      label: t("admin.music.finish"),
                                      action: finishSchedule.bind(null, schedule.id),
                                    },
                                    {
                                      label: t("admin.music.cancel"),
                                      action: cancelSchedule.bind(null, schedule.id),
                                      variant: "danger" as const,
                                    },
                                  ]
                                : [
                                    {
                                      label: t("admin.music.restore"),
                                      action: restoreSchedule.bind(null, schedule.id),
                                    },
                                  ]),
                            ]}
                          />
                        </Td>
                      </ClickableRow>
                    );
                  })
                ) : (
                  <Tr>
                    <Td colSpan={6}>{t("admin.music.empty")}</Td>
                  </Tr>
                )}
              </TBody>
            </Table>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="subtle text-sm">
                {formatText("admin.music.showing", {
                  from: String(
                    (safePage - 1) * ADMIN_PAGE_SIZE.liveMusic + (schedules.length ? 1 : 0),
                  ),
                  to: String((safePage - 1) * ADMIN_PAGE_SIZE.liveMusic + schedules.length),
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
