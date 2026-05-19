"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { TOAST_EVENT } from "@/components/ui/Toaster";
import { t } from "@/lib/i18n";
import { createReservation, type ReservationFormState } from "@/app/(public)/reservation/actions";

const INITIAL_STATE: ReservationFormState = {
  ok: false,
  message: "",
};

type ReservationRoom = {
  id: string;
  name: string;
};

export function ReservationForm({ rooms }: { rooms: ReservationRoom[] }) {
  const [state, formAction, isPending] = useActionState(createReservation, INITIAL_STATE);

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

    if (state.redirectUrl) {
      const timer = window.setTimeout(() => {
        window.location.href = state.redirectUrl as string;
      }, 900);

      return () => window.clearTimeout(timer);
    }
  }, [state]);

  return (
    <form action={formAction} className="card grid gap-4 p-6 md:p-8">
      <div className="grid gap-4 md:grid-cols-2">
        <input className="input" name="customerName" required placeholder={t("reservation.name")} />
        <input
          className="input"
          name="customerPhone"
          required
          placeholder={t("reservation.phone")}
        />
      </div>
      <select className="input" name="reservationType">
        <option value="Table Booking">{t("reservation.type.table")}</option>
        <option value="Room / Work Space">{t("reservation.type.room")}</option>
        <option value="Private Event">{t("reservation.type.event")}</option>
        <option value="General Inquiry">{t("reservation.type.general")}</option>
      </select>
      <div className="grid gap-4 md:grid-cols-3">
        <input className="input" type="date" name="reservationDate" required />
        <input
          className="input"
          name="reservationTime"
          placeholder={t("reservation.time")}
          required
        />
        <input className="input" type="number" name="peopleCount" min="1" defaultValue="2" />
      </div>
      <select className="input" name="roomId">
        <option value="">{t("reservation.noRoom")}</option>
        {rooms.map((room) => (
          <option value={room.id} key={room.id}>
            {room.name}
          </option>
        ))}
      </select>
      <textarea className="input min-h-32" name="notes" placeholder={t("reservation.notes")} />
      <Button disabled={isPending} type="submit" variant="primary">
        {isPending ? "Memproses..." : t("reservation.submit")}
      </Button>
    </form>
  );
}
