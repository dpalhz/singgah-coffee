"use client";

import Script from "next/script";
import Image from "next/image";
import { useActionState, useEffect, useState } from "react";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { TOAST_EVENT } from "@/components/ui/Toaster";
import { createReservation, type ReservationFormState } from "@/app/(public)/reservation/actions";
import { formatPrice } from "@/lib/format";
import { t } from "@/lib/i18n";
import { useThemeMode } from "@/stores/theme-store";

const INITIAL_STATE: ReservationFormState = {
  ok: false,
  message: "",
};

function getFallbackBookingMode(canShared: boolean, canPrivate: boolean) {
  if (canShared) return "SHARED";
  if (canPrivate) return "PRIVATE";
  return "CUSTOM";
}

function isBookingModeAvailable(mode: string, canShared: boolean, canPrivate: boolean) {
  if (mode === "SHARED") return canShared;
  if (mode === "PRIVATE") return canPrivate;
  return mode === "CUSTOM";
}

type ReservationRoom = {
  id: string;
  name: string;
  description: string | null;
  capacity: number | null;
  facilities: string | null;
  imageUrl: string | null;
  minimumOrder: number | null;
  allowShared: boolean;
  allowPrivate: boolean;
};

export function ReservationForm({
  rooms,
  turnstileSiteKey,
}: {
  rooms: ReservationRoom[];
  turnstileSiteKey?: string;
}) {
  const [state, formAction, isPending] = useActionState(createReservation, INITIAL_STATE);
  const theme = useThemeMode();
  const values = state.values ?? {};
  const [selectedRoomId, setSelectedRoomId] = useState(values.roomId ?? "");
  const today = new Date().toISOString().slice(0, 10);

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);
  // Determine available booking modes based on selected room
  const canShared = !selectedRoom || selectedRoom.allowShared;
  const canPrivate = !selectedRoom || selectedRoom.allowPrivate;
  // Default booking mode: pick first available
  const [bookingMode, setBookingMode] = useState<string>(
    values.bookingMode || getFallbackBookingMode(canShared, canPrivate),
  );
  const selectedBookingMode = isBookingModeAvailable(bookingMode, canShared, canPrivate)
    ? bookingMode
    : getFallbackBookingMode(canShared, canPrivate);

  useEffect(() => {
    if (!state.message) return;

    window.dispatchEvent(
      new CustomEvent(TOAST_EVENT, {
        detail: {
          message: state.message,
          type: state.ok ? "success" : "error",
        },
      }),
    );

    if (state.ok && state.redirectUrl) {
      const timer = window.setTimeout(() => {
        window.location.href = state.redirectUrl as string;
      }, 2800);

      return () => window.clearTimeout(timer);
    }
  }, [state]);

  return (
    <div className="grid gap-5">
      {turnstileSiteKey ? (
        <Script
          async
          defer
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="afterInteractive"
        />
      ) : null}

      {state.ok ? (
        <div className="card border-[color-mix(in_srgb,var(--success)_34%,var(--line))] bg-[color-mix(in_srgb,var(--success-soft)_48%,var(--card))] p-5">
          <div className="flex gap-3">
            <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-[var(--success-ink)]" />
            <div className="min-w-0">
              <h2 className="text-xl font-black text-[var(--success-ink)]">
                Permintaan reservasi diterima
              </h2>
              <p className="mt-2 text-sm leading-6 text-[var(--success-ink)]">
                Admin akan menghubungi untuk konfirmasi ketersediaan. WhatsApp akan terbuka
                otomatis, atau kamu bisa lanjut chat sekarang.
              </p>
              {state.summary ? (
                <dl className="mt-4 grid gap-2 text-sm text-[var(--success-ink)] sm:grid-cols-2">
                  <SummaryItem
                    label="Tanggal"
                    value={`${state.summary.date}, ${state.summary.time}`}
                  />
                  <SummaryItem label="Jumlah orang" value={`${state.summary.people} orang`} />
                  <SummaryItem label="Jenis" value={state.summary.type} />
                  <SummaryItem label="Area" value={state.summary.roomName} />
                </dl>
              ) : null}
              {state.redirectUrl ? (
                <Button
                  className="mt-4 bg-green-800 hover:shadow-[0_16px_30px_rgba(22,101,52,0.2)]"
                  href={state.redirectUrl}
                  prefix={<MessageCircle className="h-4 w-4" />}
                  target="_blank"
                  variant="primary"
                >
                  Hubungi Admin via WhatsApp
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <form action={formAction} className="card public-responsive-card grid gap-5">
        <div>
          <p className="text-sm font-black text-[var(--primary)]">Data pelanggan</p>
          <p className="subtle mt-1 text-sm leading-6">
            Nomor WhatsApp dipakai admin untuk konfirmasi. Reservasi belum final sebelum
            dikonfirmasi admin.
          </p>
        </div>

        <div aria-hidden="true" className="hidden">
          <label>
            Company
            <input autoComplete="off" name="company" tabIndex={-1} />
          </label>
        </div>

        <div className="public-form-grid-two grid gap-4">
          <Field
            error={state.fieldErrors?.customerName}
            htmlFor="customerName"
            label="Nama lengkap"
            reserveDescriptionSpace
          >
            <Input
              autoComplete="name"
              defaultValue={values.customerName}
              id="customerName"
              name="customerName"
              placeholder="Contoh: Dilla Putri"
              required
            />
          </Field>
          <Field
            error={state.fieldErrors?.customerPhone}
            description="Gunakan nomor WhatsApp aktif."
            htmlFor="customerPhone"
            label="Nomor WhatsApp"
            reserveDescriptionSpace
          >
            <Input
              autoComplete="tel"
              defaultValue={values.customerPhone}
              id="customerPhone"
              inputMode="tel"
              name="customerPhone"
              placeholder="Contoh: 0812 3456 7890"
              required
            />
          </Field>
        </div>

        <Field
          error={state.fieldErrors?.reservationType}
          htmlFor="reservationType"
          label="Jenis reservasi"
        >
          <Select
            defaultValue={values.reservationType ?? "Table Booking"}
            id="reservationType"
            name="reservationType"
          >
            <option value="Table Booking">{t("reservation.type.table")}</option>
            <option value="Room / Work Space">{t("reservation.type.room")}</option>
            <option value="Private Event">{t("reservation.type.event")}</option>
            <option value="General Inquiry">{t("reservation.type.general")}</option>
          </Select>
        </Field>

        <Field
          error={state.fieldErrors?.roomId}
          description="Ketersediaan area bersifat indikatif. Admin akan konfirmasi lagi sesuai kondisi lapangan."
          label="Pilihan area atau ruangan"
        >
          <div className="grid gap-3">
            <label className="block cursor-pointer">
              <input
                checked={!selectedRoomId}
                className="peer sr-only"
                name="roomId"
                onChange={() => setSelectedRoomId("")}
                type="radio"
                value=""
              />
              <span className="border-line bg-input peer-checked:border-accent block rounded-xl border p-4 transition peer-checked:bg-[color-mix(in_srgb,var(--accent)_10%,var(--card))] hover:border-[color-mix(in_srgb,var(--accent)_40%,var(--line))]">
                <span className="block font-black">{t("reservation.noRoom")}</span>
                <span className="subtle mt-1 block text-sm leading-6">
                  Cocok kalau kamu fleksibel atau ingin admin bantu pilihkan area terbaik.
                </span>
              </span>
            </label>

            {rooms.map((room) => (
              <label className="block cursor-pointer" key={room.id}>
                <input
                  checked={selectedRoomId === room.id}
                  className="peer sr-only"
                  name="roomId"
                  onChange={() => setSelectedRoomId(room.id)}
                  type="radio"
                  value={room.id}
                />
                <span className="border-line bg-input peer-checked:border-accent grid gap-3 rounded-xl border p-3 transition peer-checked:bg-[color-mix(in_srgb,var(--accent)_10%,var(--card))] hover:border-[color-mix(in_srgb,var(--accent)_40%,var(--line))] sm:grid-cols-[7rem_1fr]">
                  {room.imageUrl ? (
                    <Image
                      alt={room.name}
                      className="h-28 w-full rounded-lg object-cover sm:h-full"
                      height={160}
                      src={room.imageUrl}
                      width={224}
                    />
                  ) : (
                    <span className="bg-surface h-28 rounded-lg sm:h-full" />
                  )}
                  <span className="min-w-0">
                    <span className="block font-black">{room.name}</span>
                    {room.description ? (
                      <span className="subtle mt-1 block text-sm leading-6">
                        {room.description}
                      </span>
                    ) : null}
                    <span className="mt-3 flex flex-wrap gap-2 text-xs font-bold text-[var(--primary)]">
                      {room.capacity ? <RoomMeta>{room.capacity} orang</RoomMeta> : null}
                      {room.minimumOrder && room.minimumOrder > 0 ? (
                        <RoomMeta>Min. {formatPrice(room.minimumOrder)}</RoomMeta>
                      ) : (
                        <RoomMeta>Tanpa minimum spend</RoomMeta>
                      )}
                      {room.facilities ? <RoomMeta>{room.facilities}</RoomMeta> : null}
                      {room.allowShared && room.allowPrivate ? (
                        <RoomMeta>Sharing & Private</RoomMeta>
                      ) : room.allowShared ? (
                        <RoomMeta>Sharing only</RoomMeta>
                      ) : (
                        <RoomMeta>Private only</RoomMeta>
                      )}
                    </span>
                  </span>
                </span>
              </label>
            ))}
          </div>
        </Field>

        <Field
          error={state.fieldErrors?.bookingMode}
          description="Mode booking tergantung area yang kamu pilih. Custom = admin akan bantu atur."
          label="Mode reservasi"
        >
          <div className="public-form-grid-three grid gap-3">
            {canShared ? (
              <BookingModeOption
                checked={selectedBookingMode === "SHARED"}
                description="Booking sejumlah seat. Area masih bisa dipakai pelanggan lain selama kapasitas cukup."
                label="Sharing seat"
                onChange={() => setBookingMode("SHARED")}
                value="SHARED"
              />
            ) : null}
            {canPrivate ? (
              <BookingModeOption
                checked={selectedBookingMode === "PRIVATE"}
                description="Booking full area/ruangan untuk rombongan kamu. Tidak sharing dengan booking lain."
                label="Full privat"
                onChange={() => setBookingMode("PRIVATE")}
                value="PRIVATE"
              />
            ) : null}
            <BookingModeOption
              checked={selectedBookingMode === "CUSTOM"}
              description="Untuk request fleksibel, over capacity, atau kombinasi beberapa area. Admin akan follow up."
              label="Custom admin"
              onChange={() => setBookingMode("CUSTOM")}
              value="CUSTOM"
            />
          </div>
        </Field>

        <div className="public-form-grid-three grid gap-x-5 gap-y-4">
          <Field
            error={state.fieldErrors?.reservationDate}
            htmlFor="reservationDate"
            label="Tanggal"
            reserveDescriptionSpace
          >
            <Input
              defaultValue={values.reservationDate}
              id="reservationDate"
              min={today}
              name="reservationDate"
              required
              type="date"
            />
          </Field>
          <Field
            error={state.fieldErrors?.reservationTime}
            description="Pakai format 24 jam."
            htmlFor="reservationTime"
            label="Jam kedatangan"
            reserveDescriptionSpace
          >
            <Input
              defaultValue={values.reservationTime}
              id="reservationTime"
              name="reservationTime"
              placeholder="19:00"
              required
              type="time"
            />
          </Field>
          <Field
            error={state.fieldErrors?.peopleCount}
            htmlFor="peopleCount"
            label="Jumlah orang"
            reserveDescriptionSpace
          >
            <Input
              defaultValue={values.peopleCount ?? "2"}
              id="peopleCount"
              min="1"
              name="peopleCount"
              required
              type="number"
            />
          </Field>
        </div>

        <Field
          error={state.fieldErrors?.notes}
          description="Tulis kebutuhan custom, contoh: ingin ruang privat 8 orang + tambahan 4 seat indoor."
          htmlFor="notes"
          label="Catatan tambahan"
        >
          <Textarea
            className="min-h-32"
            defaultValue={values.notes}
            id="notes"
            name="notes"
            placeholder={t("reservation.notes")}
          />
        </Field>

        {turnstileSiteKey ? (
          <Field error={state.fieldErrors?.turnstile} label="Verifikasi keamanan">
            <div
              className="cf-turnstile"
              data-sitekey={turnstileSiteKey}
              data-theme={theme}
              key={theme}
            />
          </Field>
        ) : null}

        <Button disabled={isPending} type="submit" variant="primary">
          {isPending ? "Mengirim permintaan..." : "Kirim Permintaan Reservasi"}
        </Button>
      </form>
    </div>
  );
}

function RoomMeta({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-[color-mix(in_srgb,var(--surface)_78%,var(--card))] px-2.5 py-1">
      {children}
    </span>
  );
}

function BookingModeOption({
  checked,
  description,
  label,
  onChange,
  value,
}: {
  checked: boolean;
  description: string;
  label: string;
  onChange: () => void;
  value: string;
}) {
  return (
    <label className="block cursor-pointer">
      <input
        checked={checked}
        className="peer sr-only"
        name="bookingMode"
        onChange={onChange}
        type="radio"
        value={value}
      />
      <span className="border-line bg-input peer-checked:border-accent block h-full rounded-xl border p-4 transition peer-checked:bg-[color-mix(in_srgb,var(--accent)_10%,var(--card))] hover:border-[color-mix(in_srgb,var(--accent)_40%,var(--line))]">
        <span className="block font-black">{label}</span>
        <span className="subtle mt-2 block text-xs leading-5">{description}</span>
      </span>
    </label>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-bold tracking-[0.08em] text-[var(--success-ink)] uppercase">
        {label}
      </dt>
      <dd className="mt-1 font-bold">{value}</dd>
    </div>
  );
}
