import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  DoorOpen,
  MessageCircle,
  Phone,
  MapPin,
  Users,
} from "lucide-react";
import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatusBadge, getStatusVariant } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { getAdminReturnTo } from "@/lib/admin-navigation";
import { db } from "@/lib/db";
import { formatDate, formatPrice, waLink } from "@/lib/format";
import { formatText, reservationTypeLabel, statusLabel, t } from "@/lib/i18n";
import { requirePagePermission } from "@/lib/rbac-page";
import { bookingModeLabel, checkReservationCapacity } from "@/lib/reservations";
import { deleteReservation, updateStatus } from "../actions";

export default async function ReservationDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.reservation.detail);
  if (denied) return denied;
  const { id } = await params;
  const requestHeaders = await headers();
  const backHref = getAdminReturnTo(
    await searchParams,
    "/admin/reservations",
    requestHeaders.get("referer"),
  );
  const reservation = await db.reservationRequest.findUnique({
    where: { id },
    include: { room: true },
  });

  if (!reservation) notFound();

  const capacity = await checkReservationCapacity({
    roomId: reservation.roomId,
    reservationDate: reservation.reservationDate,
    reservationTime: reservation.reservationTime,
    peopleCount: reservation.peopleCount,
    bookingMode: reservation.bookingMode,
    excludeReservationId: reservation.id,
  });

  return (
    <AdminShell title={t("admin.reservations.title")}>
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
              <h1 className="text-xl font-black">{reservation.customerName}</h1>
              <p className="subtle text-sm">{reservation.customerPhone}</p>
            </div>
          </div>
          <StatusBadge dot variant={getStatusVariant(reservation.status)}>
            {statusLabel(reservation.status)}
          </StatusBadge>
        </div>

        {/* Detail Cards */}
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Info Card */}
          <div className="card grid gap-5 p-6">
            <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
              Detail Reservasi
            </h2>

            <div className="grid gap-4">
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[var(--muted)]" />
                <div>
                  <p className="text-sm font-bold">Tanggal</p>
                  <p className="mt-0.5 text-sm">{formatDate(reservation.reservationDate)}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--muted)]" />
                <div>
                  <p className="text-sm font-bold">Waktu</p>
                  <p className="mt-0.5 text-sm">{reservation.reservationTime}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-[var(--muted)]" />
                <div>
                  <p className="text-sm font-bold">Jumlah Orang</p>
                  <p className="mt-0.5 text-sm">{reservation.peopleCount} orang</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--muted)]" />
                <div>
                  <p className="text-sm font-bold">Ruangan</p>
                  {reservation.room ? (
                    <Link
                      className="mt-0.5 inline-flex w-fit text-sm font-bold text-[var(--accent)] transition hover:underline"
                      href={`/admin/rooms/${reservation.room.id}`}
                    >
                      {reservation.room.name}
                    </Link>
                  ) : (
                    <p className="mt-0.5 text-sm">Fleksibel / custom</p>
                  )}
                </div>
              </div>
            </div>

            <div className="border-line border-t pt-4">
              <div className="flex flex-wrap gap-2">
                <StatusBadge variant={getStatusVariant(reservation.bookingMode)}>
                  {bookingModeLabel(reservation.bookingMode)}
                </StatusBadge>
                <StatusBadge variant="neutral">
                  {reservationTypeLabel(reservation.reservationType)}
                </StatusBadge>
              </div>
            </div>
          </div>

          {/* Capacity & Notes Card */}
          <div className="grid gap-4">
            <div className="card p-6">
              <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                Kapasitas
              </h2>
              <div className="mt-3">
                {reservation.bookingMode === "CUSTOM" ? (
                  <p className="text-sm text-[var(--muted)]">Manual review diperlukan</p>
                ) : capacity.ok ? (
                  <p className="text-sm font-bold text-emerald-700">
                    ✓ Aman untuk confirm
                    {capacity.remainingSeats != null
                      ? ` · sisa ${capacity.remainingSeats} seat`
                      : ""}
                  </p>
                ) : (
                  <p className="text-sm font-bold text-[var(--danger-ink)]">{capacity.reason}</p>
                )}
              </div>
            </div>

            {reservation.notes ? (
              <div className="card p-6">
                <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                  Catatan Pelanggan
                </h2>
                <p className="mt-3 text-sm leading-relaxed">{reservation.notes}</p>
              </div>
            ) : null}

            {reservation.adminNotes ? (
              <div className="card p-6">
                <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                  Catatan Admin
                </h2>
                <p className="mt-3 text-sm leading-relaxed">{reservation.adminNotes}</p>
              </div>
            ) : null}

            <div className="card p-6">
              <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                Info Tambahan
              </h2>
              <div className="mt-3 grid gap-2 text-sm">
                <p>
                  <span className="text-[var(--muted)]">Dibuat: </span>
                  {formatDate(reservation.createdAt)}
                </p>
                <p>
                  <span className="text-[var(--muted)]">Diperbarui: </span>
                  {formatDate(reservation.updatedAt)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {reservation.room ? (
          <Link
            className="card grid gap-4 p-6 transition hover:border-[var(--accent)] lg:grid-cols-[12rem_1fr_auto] lg:items-center"
            href={`/admin/rooms/${reservation.room.id}`}
          >
            <div className="overflow-hidden rounded-xl bg-[var(--surface)]">
              {reservation.room.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  alt={reservation.room.name}
                  className="aspect-[4/3] w-full object-cover"
                  src={reservation.room.imageUrl}
                />
              ) : (
                <div className="grid aspect-[4/3] place-items-center text-[var(--muted)]">
                  <DoorOpen className="h-8 w-8" />
                </div>
              )}
            </div>

            <div>
              <p className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                Ruangan yang Dipilih
              </p>
              <h2 className="mt-2 text-xl font-black">{reservation.room.name}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {reservation.room.capacity ? (
                  <StatusBadge variant="neutral">{reservation.room.capacity} orang</StatusBadge>
                ) : null}
                {reservation.room.allowShared ? (
                  <StatusBadge variant="info">Sharing</StatusBadge>
                ) : null}
                {reservation.room.allowPrivate ? (
                  <StatusBadge variant="accent">Private</StatusBadge>
                ) : null}
              </div>
              {reservation.room.facilities ? (
                <p className="subtle mt-3 line-clamp-2 text-sm leading-6">
                  {reservation.room.facilities}
                </p>
              ) : null}
              {reservation.room.minimumOrder ? (
                <p className="mt-2 text-sm font-bold">
                  Min. order {formatPrice(reservation.room.minimumOrder.toString())}
                </p>
              ) : null}
            </div>

            <span className="inline-flex w-fit items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--card)] px-4 py-3 text-sm font-bold text-[var(--accent)]">
              Lihat Detail Ruangan
            </span>
          </Link>
        ) : null}

        {/* Action Bar */}
        <div className="card flex flex-wrap items-center gap-3 p-5">
          <Button
            href={waLink(
              reservation.customerPhone,
              formatText("admin.reservations.waMessage", {
                name: reservation.customerName,
              }),
            )}
            prefix={<MessageCircle className="h-4 w-4" />}
            size="sm"
            target="_blank"
            variant="secondary"
          >
            WhatsApp
          </Button>

          {reservation.status !== "CONFIRMED" ? (
            <form action={updateStatus.bind(null, reservation.id, "CONFIRMED")}>
              <Button size="sm" type="submit" variant="primary">
                Konfirmasi
              </Button>
            </form>
          ) : null}

          {reservation.status !== "CONTACTED" ? (
            <form action={updateStatus.bind(null, reservation.id, "CONTACTED")}>
              <Button size="sm" type="submit" variant="secondary">
                Tandai Dihubungi
              </Button>
            </form>
          ) : null}

          {reservation.status !== "CANCELLED" ? (
            <form action={updateStatus.bind(null, reservation.id, "CANCELLED")}>
              <Button size="sm" type="submit" variant="secondary">
                Batalkan
              </Button>
            </form>
          ) : null}

          <Button href={`/admin/reservations/${reservation.id}/edit`} size="sm" variant="secondary">
            Edit Detail
          </Button>

          <form action={deleteReservation.bind(null, reservation.id)}>
            <Button size="sm" type="submit" variant="danger">
              {t("common.delete")}
            </Button>
          </form>
        </div>
      </div>
    </AdminShell>
  );
}
