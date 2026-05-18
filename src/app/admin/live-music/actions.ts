"use server";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
export async function createSchedule(formData: FormData) {
  await db.liveMusicSchedule.create({
    data: {
      performerName: String(formData.get("performerName")),
      genre: String(formData.get("genre") || ""),
      posterUrl: String(formData.get("posterUrl") || ""),
      scheduleDate: new Date(String(formData.get("scheduleDate"))),
      startTime: String(formData.get("startTime") || ""),
      endTime: String(formData.get("endTime") || ""),
      status: "SCHEDULED",
    },
  });
  revalidatePath("/admin/live-music");
  revalidatePath("/live-music");
}
export async function cancelSchedule(id: string) {
  await db.liveMusicSchedule.update({ where: { id }, data: { status: "CANCELLED" } });
  revalidatePath("/admin/live-music");
  revalidatePath("/live-music");
}
