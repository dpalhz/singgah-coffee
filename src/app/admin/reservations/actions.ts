"use server";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { ReservationStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/rbac";
import { checkReservationCapacity } from "@/lib/reservations";

const BOOKING_MODES = ["SHARED", "PRIVATE", "CUSTOM"] as const;

function redirectWithToast(message: string, type: "success" | "error" = "success"): never {
  const params = new URLSearchParams({
    toast: message,
    toastType: type,
  });
  redirect(`/admin/reservations?${params.toString()}`);
}

export async function updateStatus(id: string, status: ReservationStatus) {
  await requirePermission(ADMIN_ACCESS_KEYS.reservation.edit);
  if (status === "CONFIRMED") {
    const reservation = await db.reservationRequest.findUnique({
      where: { id },
      select: {
        bookingMode: true,
        peopleCount: true,
        reservationDate: true,
        reservationTime: true,
        roomId: true,
      },
    });

    if (!reservation) redirectWithToast("Reservasi tidak ditemukan.", "error");

    const capacityCheck = await checkReservationCapacity({
      roomId: reservation.roomId,
      reservationDate: reservation.reservationDate,
      reservationTime: reservation.reservationTime,
      peopleCount: reservation.peopleCount,
      bookingMode: reservation.bookingMode,
      excludeReservationId: id,
    });

    if (!capacityCheck.ok) {
      redirectWithToast(
        `${capacityCheck.reason} Ubah ke custom/manual atau hubungi pelanggan sebelum confirm.`,
        "error",
      );
    }
  }

  await db.reservationRequest.update({ where: { id }, data: { status } });
  revalidatePath("/admin/reservations");
  redirectWithToast("Status reservasi berhasil diperbarui.");
}

export async function deleteReservation(id: string) {
  await requirePermission(ADMIN_ACCESS_KEYS.reservation.delete);
  await db.reservationRequest.delete({ where: { id } });
  revalidatePath("/admin/reservations");
  redirectWithToast("Reservasi berhasil dihapus.");
}

export async function updateReservationDetails(id: string, formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.reservation.edit);
  const bookingMode = String(formData.get("bookingMode") || "SHARED");
  const peopleCount = Number(formData.get("peopleCount") || 1);
  const roomId = String(formData.get("roomId") || "") || null;
  const adminNotes = String(formData.get("adminNotes") || "").trim();

  if (!BOOKING_MODES.includes(bookingMode as (typeof BOOKING_MODES)[number])) {
    redirectWithToast("Mode reservasi tidak valid.", "error");
  }

  if (!Number.isInteger(peopleCount) || peopleCount < 1 || peopleCount > 200) {
    redirectWithToast("Jumlah orang tidak valid.", "error");
  }

  if (roomId) {
    const room = await db.room.findFirst({
      where: { id: roomId, isAvailable: true },
      select: { id: true },
    });
    if (!room) redirectWithToast("Ruangan tidak tersedia.", "error");
  }

  await db.reservationRequest.update({
    where: { id },
    data: {
      bookingMode: bookingMode as (typeof BOOKING_MODES)[number],
      peopleCount,
      roomId,
      adminNotes: adminNotes || null,
    },
  });
  revalidatePath("/admin/reservations");
  redirectWithToast("Detail reservasi berhasil diperbarui.");
}
