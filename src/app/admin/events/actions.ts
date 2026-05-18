"use server";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
export async function createEvent(formData: FormData) {
  await db.event.create({
    data: {
      title: String(formData.get("title")),
      description: String(formData.get("description") || ""),
      posterUrl: String(formData.get("posterUrl") || ""),
      eventDate: new Date(String(formData.get("eventDate"))),
      startTime: String(formData.get("startTime") || ""),
      endTime: String(formData.get("endTime") || ""),
      location: String(formData.get("location") || "Singgah Coffee"),
      status: "UPCOMING",
    },
  });
  revalidatePath("/admin/events");
  revalidatePath("/events");
}
