"use server";
import { ReservationStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

function redirectWithToast(message: string) {
  const params = new URLSearchParams({
    toast: message,
    toastType: "success",
  });
  redirect(`/admin/reservations?${params.toString()}`);
}

export async function updateStatus(id: string, status: ReservationStatus) {
  await db.reservationRequest.update({ where: { id }, data: { status } });
  revalidatePath("/admin/reservations");
  redirectWithToast("Status reservasi berhasil diperbarui.");
}

export async function deleteReservation(id: string) {
  await db.reservationRequest.delete({ where: { id } });
  revalidatePath("/admin/reservations");
  redirectWithToast("Reservasi berhasil dihapus.");
}
