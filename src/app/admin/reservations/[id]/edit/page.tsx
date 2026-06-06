import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { db } from "@/lib/db";
import { formatDate, waLink } from "@/lib/format";
import { formatText, reservationTypeLabel, statusLabel, t } from "@/lib/i18n";
import { bookingModeLabel, checkReservationCapacity } from "@/lib/reservations";
import { deleteReservation, updateReservationDetails, updateStatus } from "../../actions";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.reservation.edit);
  if (denied) return denied;
  const { id } = await params;
  const reservation = await db.reservationRequest.findUnique({
    where: { id },
    include: { room: true },
  });

  if (!reservation) notFound();

  const rooms = await db.room.findMany({
    where: { isAvailable: true },
    select: { id: true, name: true, capacity: true },
    orderBy: { createdAt: "asc" },
  });
  const capacity = await checkReservationCapacity({
    roomId: reservation.roomId,
    reservationDate: reservation.reservationDate,
    reservationTime: reservation.reservationTime,
    peopleCount: reservation.peopleCount,
    bookingMode: reservation.bookingMode,
    excludeReservationId: reservation.id,
  });

  return (
    <AdminShell title="Detail Reservasi">
      <div className="grid gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            href="/admin/reservations"
            prefix={<ArrowLeft className="h-4 w-4" />}
            variant="secondary"
          >
            {t("common.back")}
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button
              href={waLink(
                reservation.customerPhone,
                formatText("admin.reservations.waMessage", { name: reservation.customerName }),
              )}
              prefix={<MessageCircle className="h-4 w-4" />}
              target="_blank"
              variant="primary"
            >
              Chat WhatsApp
            </Button>
          </div>
        </div>

        <section className="grid gap-4 lg:grid-cols-[1fr_.7fr]">
          <div className="card p-6">
            <p className="subtle text-xs font-black tracking-[0.18em] uppercase">
              Customer request
            </p>
            <h2 className="mt-2 text-2xl font-black">{reservation.customerName}</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <Info label="WhatsApp" value={reservation.customerPhone} />
              <Info label="Status" value={statusLabel(reservation.status)} />
              <Info
                label="Tanggal"
                value={`${formatDate(reservation.reservationDate)} · ${reservation.reservationTime}`}
              />
              <Info label="Jenis" value={reservationTypeLabel(reservation.reservationType)} />
              <Info label="Mode" value={bookingModeLabel(reservation.bookingMode)} />
              <Info
                label="Area awal"
                value={
                  reservation.room ? (
                    <Link
                      className="inline-flex w-fit text-[var(--accent)] transition hover:underline"
                      href={`/admin/rooms/${reservation.room.id}`}
                    >
                      {reservation.room.name}
                    </Link>
                  ) : (
                    "Fleksibel / custom"
                  )
                }
              />
              <Info label="Jumlah orang" value={`${reservation.peopleCount} orang`} />
              <Info label="Dibuat" value={formatDate(reservation.createdAt)} />
            </div>
            <div className="mt-5 grid gap-2">
              <p className="text-sm font-black text-[var(--primary)]">Catatan pelanggan</p>
              <p className="subtle rounded-xl bg-[var(--surface)] p-4 leading-7">
                {reservation.notes || "Tidak ada catatan pelanggan."}
              </p>
            </div>
          </div>

          <aside className="card h-fit p-6">
            <p className="subtle text-xs font-black tracking-[0.18em] uppercase">Slot check</p>
            <h2 className="mt-2 text-xl font-black">
              {reservation.bookingMode === "CUSTOM"
                ? "Manual review"
                : capacity.ok
                  ? "Aman untuk confirm"
                  : "Perlu penyesuaian"}
            </h2>
            <p
              className={
                capacity.ok
                  ? "mt-3 text-sm leading-6 text-emerald-700"
                  : "mt-3 text-sm leading-6 text-[var(--danger-ink)]"
              }
            >
              {reservation.bookingMode === "CUSTOM"
                ? "Mode custom tidak dikunci otomatis. Pastikan arrangement sudah aman sebelum confirm."
                : capacity.ok
                  ? `Slot tidak bentrok. ${capacity.remainingSeats != null ? `Sisa seat indikatif ${capacity.remainingSeats}.` : ""}`
                  : capacity.reason}
            </p>
            <div className="mt-5 grid gap-2">
              <form action={updateStatus.bind(null, reservation.id, "CONTACTED")}>
                <Button fullWidth type="submit" variant="secondary">
                  Mark Contacted
                </Button>
              </form>
              <form action={updateStatus.bind(null, reservation.id, "CONFIRMED")}>
                <Button fullWidth type="submit" variant="primary">
                  Confirm Reservasi
                </Button>
              </form>
              <form action={updateStatus.bind(null, reservation.id, "COMPLETED")}>
                <Button fullWidth type="submit" variant="secondary">
                  Complete
                </Button>
              </form>
              <form action={updateStatus.bind(null, reservation.id, "CANCELLED")}>
                <Button fullWidth type="submit" variant="secondary">
                  Cancel
                </Button>
              </form>
            </div>
          </aside>
        </section>

        <section className="card p-6">
          <div className="mb-5">
            <p className="subtle text-xs font-black tracking-[0.18em] uppercase">
              Admin adjustment
            </p>
            <h2 className="mt-2 text-xl font-black">Sesuaikan request sebelum confirm</h2>
            <p className="subtle mt-2 leading-6">
              Gunakan ini setelah chat WhatsApp jika pelanggan butuh full privat, sharing seat, atau
              custom arrangement.
            </p>
          </div>

          <form action={updateReservationDetails.bind(null, reservation.id)} className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-3">
              <Field htmlFor="bookingMode" label="Mode booking">
                <Select defaultValue={reservation.bookingMode} id="bookingMode" name="bookingMode">
                  <option value="SHARED">Sharing seat</option>
                  <option value="PRIVATE">Full privat</option>
                  <option value="CUSTOM">Custom admin</option>
                </Select>
              </Field>
              <Field htmlFor="peopleCount" label="Jumlah orang final">
                <Input
                  defaultValue={reservation.peopleCount}
                  id="peopleCount"
                  min="1"
                  name="peopleCount"
                  type="number"
                />
              </Field>
              <Field htmlFor="roomId" label="Area / ruangan final">
                <Select defaultValue={reservation.roomId ?? ""} id="roomId" name="roomId">
                  <option value="">Fleksibel / custom</option>
                  {rooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.name}
                      {room.capacity ? ` · ${room.capacity} orang` : ""}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field htmlFor="adminNotes" label="Catatan admin / kesepakatan final">
              <Textarea
                className="min-h-36"
                defaultValue={reservation.adminNotes ?? ""}
                id="adminNotes"
                name="adminNotes"
                placeholder="Contoh: pelanggan setuju full privat, min spend Rp250.000, tambah 2 kursi indoor bila tersedia."
              />
            </Field>
            <Button type="submit" variant="primary">
              Simpan Detail
            </Button>
          </form>
          <form action={deleteReservation.bind(null, reservation.id)} className="mt-3">
            <Button type="submit" variant="danger">
              Hapus Reservasi
            </Button>
          </form>
        </section>
      </div>
    </AdminShell>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-[var(--surface)] p-4">
      <p className="subtle text-xs font-bold tracking-[0.12em] uppercase">{label}</p>
      <p className="mt-1 font-black">{value}</p>
    </div>
  );
}
