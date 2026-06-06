import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, DoorOpen, ImageIcon, Users } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatusBadge, getStatusVariant } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { getAdminReturnTo } from "@/lib/admin-navigation";
import { ADMIN_ACTIVE_RESERVATION_STATUSES } from "@/lib/constants/admin-pages";
import { LIVE_MUSIC_WEEKDAY_LABEL_KEYS } from "@/lib/constants/live-music";
import { db } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/format";
import { statusLabel, t } from "@/lib/i18n";
import { bookingModeLabel } from "@/lib/reservations";
import { deleteRoom, toggleRoomAvailability } from "../actions";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function RoomDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.room.detail);
  if (denied) return denied;
  const { id } = await params;
  const requestHeaders = await headers();
  const backHref = getAdminReturnTo(
    await searchParams,
    "/admin/rooms",
    requestHeaders.get("referer"),
  );
  const room = await db.room.findUnique({
    where: { id },
    include: {
      images: { orderBy: { displayOrder: "asc" } },
      operatingHours: { orderBy: { weekday: "asc" } },
      _count: { select: { reservations: true } },
    },
  });

  if (!room) notFound();

  // Get today's confirmed reservations for this room
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayReservations = await db.reservationRequest.findMany({
    where: {
      roomId: id,
      status: "CONFIRMED",
      reservationDate: today,
    },
    orderBy: { reservationTime: "asc" },
    select: {
      id: true,
      customerName: true,
      reservationTime: true,
      peopleCount: true,
      bookingMode: true,
    },
  });
  const activeReservations = await db.reservationRequest.findMany({
    where: {
      roomId: id,
      status: { in: ADMIN_ACTIVE_RESERVATION_STATUSES },
    },
    orderBy: [{ reservationDate: "asc" }, { reservationTime: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      customerName: true,
      customerPhone: true,
      reservationDate: true,
      reservationTime: true,
      peopleCount: true,
      bookingMode: true,
      status: true,
    },
  });

  const confirmedSharedSeats = todayReservations
    .filter((r) => r.bookingMode === "SHARED")
    .reduce((sum, r) => sum + r.peopleCount, 0);
  const hasPrivateToday = todayReservations.some((r) => r.bookingMode === "PRIVATE");
  const remainingSeats = room.capacity ? room.capacity - confirmedSharedSeats : null;

  return (
    <AdminShell title="Detail Ruangan">
      <div className="grid gap-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              href={backHref}
              prefix={<ArrowLeft className="h-4 w-4" />}
              size="sm"
              variant="ghost"
            >
              {t("common.back")}
            </Button>
            <div>
              <h1 className="text-xl font-black">{room.name}</h1>
              <p className="subtle text-sm">/{room.slug}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge variant={room.isAvailable ? "success" : "danger"}>
              {room.isAvailable ? "Tersedia" : "Tidak tersedia"}
            </StatusBadge>
            {room.allowShared ? <StatusBadge variant="info">Sharing</StatusBadge> : null}
            {room.allowPrivate ? <StatusBadge variant="accent">Private</StatusBadge> : null}
            {activeReservations.length ? (
              <StatusBadge dot variant="warning">
                {activeReservations.length} reservasi aktif
              </StatusBadge>
            ) : null}
          </div>
        </div>

        {/* Content */}
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Main info */}
          <div className="grid gap-4 lg:col-span-2">
            {/* Cover image */}
            {room.imageUrl ? (
              <div className="card overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt={room.name}
                  className="aspect-[21/9] w-full object-cover"
                  src={room.imageUrl}
                />
              </div>
            ) : null}

            {/* Description */}
            <div className="card p-6">
              <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                Deskripsi
              </h2>
              <p className="mt-3 text-sm leading-relaxed">
                {room.description || "Belum ada deskripsi."}
              </p>
              {room.facilities ? (
                <div className="mt-4">
                  <p className="text-xs font-bold text-[var(--muted)]">Fasilitas</p>
                  <p className="mt-1 text-sm">{room.facilities}</p>
                </div>
              ) : null}
            </div>

            {/* Active reservations */}
            <div className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                    Reservasi Belum Selesai
                  </h2>
                  <p className="subtle mt-2 text-sm">
                    {activeReservations.length
                      ? `${activeReservations.length} reservasi masih perlu dipantau untuk ruangan ini.`
                      : "Tidak ada reservasi aktif untuk ruangan ini."}
                  </p>
                </div>
                {activeReservations.length ? (
                  <StatusBadge dot variant="warning">
                    Aktif
                  </StatusBadge>
                ) : (
                  <StatusBadge variant="success">Clear</StatusBadge>
                )}
              </div>

              {activeReservations.length ? (
                <div className="mt-4 grid gap-2">
                  {activeReservations.map((reservation) => (
                    <Link
                      className="grid gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 transition hover:border-[var(--accent)] hover:bg-[color-mix(in_srgb,var(--accent)_8%,var(--surface))] sm:grid-cols-[1fr_auto]"
                      href={`/admin/reservations/${reservation.id}`}
                      key={reservation.id}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-black">{reservation.customerName}</p>
                          <StatusBadge dot variant={getStatusVariant(reservation.status)}>
                            {statusLabel(reservation.status)}
                          </StatusBadge>
                        </div>
                        <p className="subtle mt-1 text-sm">{reservation.customerPhone}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <StatusBadge variant={getStatusVariant(reservation.bookingMode)}>
                            {bookingModeLabel(reservation.bookingMode)}
                          </StatusBadge>
                          <StatusBadge variant="neutral">
                            {reservation.peopleCount} orang
                          </StatusBadge>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm font-bold sm:justify-end">
                        <Calendar className="h-4 w-4 text-[var(--muted)]" />
                        <span>{formatDate(reservation.reservationDate)}</span>
                        <span className="text-[var(--muted)]">·</span>
                        <span>{reservation.reservationTime}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Today's occupancy */}
            <div className="card p-6">
              <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                Okupansi Hari Ini
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-[var(--surface)] p-4">
                  <p className="text-xs font-bold text-[var(--muted)]">Kapasitas</p>
                  <p className="mt-1 text-2xl font-black">{room.capacity || "∞"}</p>
                </div>
                <div className="rounded-xl bg-[var(--surface)] p-4">
                  <p className="text-xs font-bold text-[var(--muted)]">Terisi (sharing)</p>
                  <p className="mt-1 text-2xl font-black">{confirmedSharedSeats}</p>
                </div>
                <div className="rounded-xl bg-[var(--surface)] p-4">
                  <p className="text-xs font-bold text-[var(--muted)]">Sisa seat</p>
                  <p className="mt-1 text-2xl font-black">
                    {hasPrivateToday ? "Penuh (private)" : (remainingSeats ?? "∞")}
                  </p>
                </div>
              </div>
              {todayReservations.length ? (
                <div className="mt-4">
                  <p className="text-xs font-bold text-[var(--muted)]">
                    Reservasi terkonfirmasi hari ini
                  </p>
                  <div className="mt-2 grid gap-2">
                    {todayReservations.map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between rounded-lg bg-[var(--surface)] px-3 py-2 text-sm"
                      >
                        <span className="font-bold">{r.customerName}</span>
                        <div className="flex items-center gap-2">
                          <span className="subtle">{r.reservationTime}</span>
                          <StatusBadge variant={r.bookingMode === "PRIVATE" ? "accent" : "info"}>
                            {r.bookingMode === "PRIVATE" ? "Private" : `${r.peopleCount} seat`}
                          </StatusBadge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="subtle mt-4 text-sm">Belum ada reservasi terkonfirmasi hari ini.</p>
              )}
            </div>

            {/* Gallery */}
            {room.images.length ? (
              <div className="card p-6">
                <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                  Galeri ({room.images.length} foto)
                </h2>
                <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
                  {room.images.map((img) => (
                    <div
                      key={img.id}
                      className="aspect-square overflow-hidden rounded-xl bg-[var(--surface)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt={img.altText || ""}
                        className="h-full w-full object-cover"
                        src={img.imageUrl}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Sidebar */}
          <div className="grid h-fit gap-4">
            <div className="card p-6">
              <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                Info
              </h2>
              <div className="mt-3 grid gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[var(--muted)]" />
                  <span>
                    Kapasitas: <b>{room.capacity || "Tidak terbatas"}</b>
                  </span>
                </div>
                {room.minimumOrder ? (
                  <p>
                    <span className="text-[var(--muted)]">Min. order: </span>
                    <b>{formatPrice(room.minimumOrder.toString())}</b>
                  </p>
                ) : null}
                {room.pricePerHour ? (
                  <p>
                    <span className="text-[var(--muted)]">Harga/jam: </span>
                    <b>{formatPrice(room.pricePerHour.toString())}</b>
                  </p>
                ) : null}
                <p>
                  <span className="text-[var(--muted)]">Total reservasi: </span>
                  <b>{room._count.reservations}</b>
                </p>
              </div>
            </div>

            {/* Operating hours */}
            <div className="card p-6">
              <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                <Clock className="mr-1.5 inline h-3.5 w-3.5" />
                Jam Operasional
              </h2>
              {room.operatingHours.length ? (
                <div className="mt-3 grid gap-1.5 text-sm">
                  {room.operatingHours.map((h) => (
                    <div key={h.id} className="flex items-center justify-between">
                      <span>
                        {t(
                          LIVE_MUSIC_WEEKDAY_LABEL_KEYS[
                            h.weekday as keyof typeof LIVE_MUSIC_WEEKDAY_LABEL_KEYS
                          ],
                        )}
                      </span>
                      <span className="font-bold">
                        {h.openTime} - {h.closeTime}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="subtle mt-3 text-sm">Belum diatur untuk ruangan ini.</p>
              )}
            </div>

            {/* Mode booking */}
            <div className="card p-6">
              <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                Mode Booking
              </h2>
              <div className="mt-3 grid gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${room.allowShared ? "bg-sky-500" : "bg-zinc-300"}`}
                  />
                  <span className="text-sm">
                    Sharing {room.allowShared ? "(aktif)" : "(nonaktif)"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${room.allowPrivate ? "bg-[var(--accent)]" : "bg-zinc-300"}`}
                  />
                  <span className="text-sm">
                    Private {room.allowPrivate ? "(aktif)" : "(nonaktif)"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="card flex flex-wrap items-center gap-3 p-5">
          <Button href={`/admin/rooms/${room.id}/edit`} size="sm" variant="primary">
            Edit Ruangan
          </Button>
          <form action={toggleRoomAvailability.bind(null, room.id, room.isAvailable)}>
            <Button size="sm" type="submit" variant="secondary">
              {room.isAvailable ? "Nonaktifkan" : "Aktifkan"}
            </Button>
          </form>
          <form action={deleteRoom.bind(null, room.id)}>
            <Button size="sm" type="submit" variant="danger">
              Hapus
            </Button>
          </form>
        </div>
      </div>
    </AdminShell>
  );
}
