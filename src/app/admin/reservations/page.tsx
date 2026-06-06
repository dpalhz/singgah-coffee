import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import type { Prisma, ReservationBookingMode, ReservationStatus } from "@prisma/client";
import { CalendarCheck2, ChevronLeft, ChevronRight, MessageCircle, UsersRound } from "lucide-react";
import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { ClickableRow } from "@/components/admin/ClickableRow";
import { ReservationFilters } from "@/components/admin/ReservationFilters";
import { RowActions } from "@/components/admin/RowActions";
import { StatusBadge, getStatusVariant } from "@/components/admin/StatusBadge";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { Table, TBody, Td, THead, Th, Tr } from "@/components/ui/Table";
import { ADMIN_PAGE_SIZE } from "@/lib/constants/admin-pages";
import { db } from "@/lib/db";
import { formatDate, waLink } from "@/lib/format";
import { formatText, reservationTypeLabel, statusLabel, t } from "@/lib/i18n";
import { requirePagePermission } from "@/lib/rbac-page";
import {
  bookingModeLabel,
  checkReservationCapacity,
  type ReservationCapacityCheck,
} from "@/lib/reservations";
import { deleteReservation, updateStatus } from "./actions";

function getValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function getValues(value: string | string[] | undefined) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function buildPageHref(page: number, filters: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (!value || (Array.isArray(value) && !value.length)) return;
    if (Array.isArray(value)) {
      value.forEach((item) => params.append(key, item));
      return;
    }
    params.set(key, value);
  });

  params.set("page", String(page));
  return `/admin/reservations?${params.toString()}`;
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.reservation.list);
  if (denied) return denied;
  const params = await searchParams;
  const q = getValue(params.q)?.trim() || "";
  const dateFrom = getValue(params.dateFrom) || "";
  const dateTo = getValue(params.dateTo) || "";
  const status = getValues(params.status).filter(Boolean);
  const bookingMode = getValues(params.bookingMode).filter(Boolean);
  const roomIds = getValues(params.room).filter(Boolean);
  const currentPage = Math.max(Number(getValue(params.page) || "1") || 1, 1);

  const where: Prisma.ReservationRequestWhereInput = {};

  if (q) {
    where.OR = [
      { customerName: { contains: q, mode: "insensitive" } },
      { customerPhone: { contains: q, mode: "insensitive" } },
      { notes: { contains: q, mode: "insensitive" } },
      { adminNotes: { contains: q, mode: "insensitive" } },
      { room: { name: { contains: q, mode: "insensitive" } } },
    ];
  }

  if (dateFrom || dateTo) {
    where.reservationDate = {
      ...(dateFrom ? { gte: new Date(`${dateFrom}T00:00:00.000Z`) } : {}),
      ...(dateTo ? { lte: new Date(`${dateTo}T23:59:59.999Z`) } : {}),
    };
  }

  if (status.length) where.status = { in: status as ReservationStatus[] };
  if (bookingMode.length) where.bookingMode = { in: bookingMode as ReservationBookingMode[] };
  if (roomIds.length) where.roomId = { in: roomIds };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [rooms, totalItems, totalAll, newCount, contactedCount, confirmedCount, todayCount] =
    await Promise.all([
      db.room.findMany({
        where: { isAvailable: true },
        select: { id: true, name: true },
        orderBy: { createdAt: "asc" },
      }),
      db.reservationRequest.count({ where }),
      db.reservationRequest.count(),
      db.reservationRequest.count({ where: { status: "NEW" } }),
      db.reservationRequest.count({ where: { status: "CONTACTED" } }),
      db.reservationRequest.count({ where: { status: "CONFIRMED" } }),
      db.reservationRequest.count({ where: { reservationDate: today } }),
    ]);

  const totalPages = Math.max(1, Math.ceil(totalItems / ADMIN_PAGE_SIZE.reservations));
  const safePage = Math.min(currentPage, totalPages);
  const reservations = await db.reservationRequest.findMany({
    where,
    include: { room: true },
    orderBy: [{ reservationDate: "desc" }, { reservationTime: "desc" }, { createdAt: "desc" }],
    skip: (safePage - 1) * ADMIN_PAGE_SIZE.reservations,
    take: ADMIN_PAGE_SIZE.reservations,
  });
  const capacityEntries: Array<[string, ReservationCapacityCheck]> = await Promise.all(
    reservations.map(async (reservation) => {
      const capacity = await checkReservationCapacity({
        roomId: reservation.roomId,
        reservationDate: reservation.reservationDate,
        reservationTime: reservation.reservationTime,
        peopleCount: reservation.peopleCount,
        bookingMode: reservation.bookingMode,
        excludeReservationId: reservation.id,
      });

      return [reservation.id, capacity];
    }),
  );
  const capacityById = new Map(capacityEntries);
  const filters = { q, dateFrom, dateTo, status, bookingMode, room: roomIds };
  const visiblePages = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (page) => Math.abs(page - safePage) <= 2 || page === 1 || page === totalPages,
  );

  return (
    <AdminShell title={t("admin.reservations.title")}>
      <Stagger className="grid gap-4 md:grid-cols-4">
        {[
          { label: t("admin.reservations.stats.total"), value: totalAll, icon: CalendarCheck2 },
          { label: t("admin.reservations.stats.new"), value: newCount, icon: MessageCircle },
          {
            label: t("admin.reservations.stats.contacted"),
            value: contactedCount,
            icon: MessageCircle,
          },
          {
            label: t("admin.reservations.stats.confirmed"),
            value: confirmedCount,
            icon: UsersRound,
          },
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
          <section className="card flex flex-wrap items-start justify-between gap-4 p-6">
            <div>
              <p className="subtle text-xs font-black tracking-[0.18em] uppercase">
                {t("admin.reservations.queue")}
              </p>
              <h2 className="mt-2 text-xl font-black">
                {formatText("admin.reservations.found", { total: String(totalItems) })}
              </h2>
              <p className="subtle mt-2 max-w-2xl leading-6">
                {t("admin.reservations.queueDescription")}
              </p>
            </div>
            <div className="rounded-xl bg-[color-mix(in_srgb,var(--accent)_10%,var(--card))] px-4 py-3 text-sm font-black text-[var(--accent)]">
              {formatText("admin.reservations.todayCount", { count: String(todayCount) })}
            </div>
          </section>
        </StaggerItem>

        <StaggerItem>
          <ReservationFilters
            bookingMode={bookingMode}
            dateFrom={dateFrom}
            dateTo={dateTo}
            key={JSON.stringify(filters)}
            q={q}
            roomIds={roomIds}
            rooms={rooms}
            status={status}
          />
        </StaggerItem>

        <StaggerItem>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="subtle text-sm">
              {formatText("admin.reservations.pageInfo", {
                total: String(totalItems),
                page: String(safePage),
                pages: String(totalPages),
              })}
            </p>
          </div>

          <Table tableClassName="min-w-[980px]">
            <THead>
              <Tr className="hover:bg-transparent">
                <Th className="w-12">
                  <input aria-label="Pilih semua" data-select-all="true" type="checkbox" />
                </Th>
                <Th>{t("admin.reservations.table.customer")}</Th>
                <Th>{t("admin.reservations.table.schedule")}</Th>
                <Th>{t("admin.reservations.table.request")}</Th>
                <Th>{t("admin.reservations.table.capacity")}</Th>
                <Th>{t("admin.reservations.table.status")}</Th>
                <Th className="w-12" />
              </Tr>
            </THead>
            <TBody>
              {reservations.length ? (
                reservations.map((reservation) => {
                  const capacity = capacityById.get(reservation.id);

                  return (
                    <ClickableRow
                      href={`/admin/reservations/${reservation.id}`}
                      key={reservation.id}
                    >
                      <Td className="w-12" label="Pilih">
                        <input
                          aria-label={`Pilih ${reservation.customerName}`}
                          name="reservationIds"
                          type="checkbox"
                          value={reservation.id}
                        />
                      </Td>
                      <Td label={t("admin.reservations.table.customer")}>
                        <b>{reservation.customerName}</b>
                        <p className="subtle mt-1">{reservation.customerPhone}</p>
                        {reservation.notes ? (
                          <p className="mt-2 line-clamp-2 max-w-72 text-xs leading-5 text-[var(--muted)]">
                            {reservation.notes}
                          </p>
                        ) : null}
                      </Td>
                      <Td label={t("admin.reservations.table.schedule")}>
                        <b>{formatDate(reservation.reservationDate)}</b>
                        <p className="subtle mt-1">{reservation.reservationTime}</p>
                      </Td>
                      <Td label={t("admin.reservations.table.request")}>
                        <p className="font-black">
                          {reservationTypeLabel(reservation.reservationType)}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <StatusBadge variant={getStatusVariant(reservation.bookingMode)}>
                            {bookingModeLabel(reservation.bookingMode)}
                          </StatusBadge>
                          <StatusBadge variant="neutral">
                            {formatText("admin.reservations.table.people", {
                              count: String(reservation.peopleCount),
                            })}
                          </StatusBadge>
                        </div>
                        {reservation.room ? (
                          <Link
                            className="mt-2 inline-flex w-fit text-sm font-bold text-[var(--accent)] transition hover:underline"
                            href={`/admin/rooms/${reservation.room.id}`}
                          >
                            {reservation.room.name}
                          </Link>
                        ) : (
                          <p className="subtle mt-2">
                            {t("admin.reservations.table.flexibleRoom")}
                          </p>
                        )}
                      </Td>
                      <Td label={t("admin.reservations.table.capacity")}>
                        {reservation.bookingMode === "CUSTOM" ? (
                          <span className="subtle text-sm">
                            {t("admin.reservations.table.manualReview")}
                          </span>
                        ) : capacity?.ok ? (
                          <span className="text-sm font-bold text-emerald-700">
                            {t("admin.reservations.table.safeToConfirm")}
                            {capacity.remainingSeats != null
                              ? ` · ${formatText("admin.reservations.table.remainingSeats", { seats: String(capacity.remainingSeats) })}`
                              : ""}
                          </span>
                        ) : (
                          <span className="text-sm font-bold text-[var(--danger-ink)]">
                            {capacity?.reason}
                          </span>
                        )}
                      </Td>
                      <Td label={t("admin.reservations.table.status")}>
                        <StatusBadge dot variant={getStatusVariant(reservation.status)}>
                          {statusLabel(reservation.status)}
                        </StatusBadge>
                        {reservation.adminNotes ? (
                          <p className="subtle mt-2 line-clamp-2 max-w-60 text-xs">
                            {reservation.adminNotes}
                          </p>
                        ) : null}
                      </Td>
                      <Td label={t("table.action")}>
                        <RowActions
                          actions={[
                            {
                              label: t("admin.reservations.action.whatsapp"),
                              href: waLink(
                                reservation.customerPhone,
                                formatText("admin.reservations.waMessage", {
                                  name: reservation.customerName,
                                }),
                              ),
                            },
                            {
                              label: t("admin.reservations.action.detail"),
                              href: `/admin/reservations/${reservation.id}`,
                            },
                            {
                              label: t("admin.reservations.action.confirm"),
                              action: updateStatus.bind(null, reservation.id, "CONFIRMED"),
                            },
                            {
                              label: t("common.delete"),
                              action: deleteReservation.bind(null, reservation.id),
                              variant: "danger",
                            },
                          ]}
                        />
                      </Td>
                    </ClickableRow>
                  );
                })
              ) : (
                <Tr>
                  <Td colSpan={7}>{t("admin.reservations.empty")}</Td>
                </Tr>
              )}
            </TBody>
          </Table>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="subtle text-sm">
              {formatText("admin.reservations.showing", {
                from: String(
                  (safePage - 1) * ADMIN_PAGE_SIZE.reservations + (reservations.length ? 1 : 0),
                ),
                to: String((safePage - 1) * ADMIN_PAGE_SIZE.reservations + reservations.length),
                total: String(totalItems),
              })}
            </p>
            <div className="flex items-center gap-1.5">
              <Button
                aria-disabled={safePage <= 1}
                aria-label={t("admin.reservations.prev")}
                className={safePage <= 1 ? "pointer-events-none" : ""}
                href={buildPageHref(Math.max(1, safePage - 1), filters)}
                prefix={<ChevronLeft className="h-4 w-4" />}
                size="icon"
                variant="secondary"
              />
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
                aria-label={t("admin.reservations.next")}
                className={safePage >= totalPages ? "pointer-events-none" : ""}
                href={buildPageHref(Math.min(totalPages, safePage + 1), filters)}
                prefix={<ChevronRight className="h-4 w-4" />}
                size="icon"
                variant="secondary"
              />
            </div>
          </div>
        </StaggerItem>
      </Stagger>
    </AdminShell>
  );
}
