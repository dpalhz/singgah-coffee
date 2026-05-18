"use server";
import { ReservationStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
export async function updateStatus(id: string, status: ReservationStatus) {
  await db.reservationRequest.update({ where: { id }, data: { status } });
  revalidatePath("/admin/reservations");
}
