"use server";
import { db } from "@/lib/db";
import { waLink } from "@/lib/format";
import { reservationTypeLabel } from "@/lib/i18n";

export type ReservationFormState = {
  ok: boolean;
  message: string;
  redirectUrl?: string;
};

export async function createReservation(
  _state: ReservationFormState,
  formData: FormData,
): Promise<ReservationFormState> {
  const setting = await db.siteSetting.findFirst();
  const contact = await db.contactInfo.findFirst();
  const name = String(formData.get("customerName") || "");
  const phone = String(formData.get("customerPhone") || "");
  const type = String(formData.get("reservationType") || "Table Booking");
  const date = String(formData.get("reservationDate") || "");
  const time = String(formData.get("reservationTime") || "");
  const people = Number(formData.get("peopleCount") || 1);
  const roomId = String(formData.get("roomId") || "") || null;
  const notes = String(formData.get("notes") || "");
  await db.reservationRequest.create({
    data: {
      customerName: name,
      customerPhone: phone,
      reservationType: type,
      reservationDate: new Date(date),
      reservationTime: time,
      peopleCount: people,
      roomId,
      notes,
    },
  });
  const message = `Halo Singgah Coffee, saya ingin reservasi.

Nama: ${name}
Nomor WhatsApp: ${phone}
Jenis reservasi: ${reservationTypeLabel(type)}
Tanggal: ${date}
Jam: ${time}
Jumlah orang: ${people}
Catatan: ${notes}`;
  const target =
    setting?.defaultWhatsapp ||
    contact?.whatsapp ||
    process.env.NEXT_PUBLIC_DEFAULT_WHATSAPP ||
    "6282114140822";
  return {
    ok: true,
    message: "Reservasi berhasil dibuat. Kamu akan diarahkan ke WhatsApp.",
    redirectUrl: waLink(target, message),
  };
}
