"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

const uploadDir = path.join(process.cwd(), "public", "uploads", "rooms");

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function extensionFromFile(file: File) {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && fromName.length <= 5) return fromName;
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  return "jpg";
}

async function uploadRoomImage(file: File, roomName: string) {
  if (!file.size || !file.type.startsWith("image/")) return "";
  await mkdir(uploadDir, { recursive: true });
  const ext = extensionFromFile(file);
  const safeName = slugify(roomName) || "room";
  const fileName = `${safeName}-${Date.now()}-${randomUUID()}.${ext}`;
  const outputPath = path.join(uploadDir, fileName);
  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(outputPath, bytes);
  return `/uploads/rooms/${fileName}`;
}

function toastUrl(pathname: string, message: string, type: "success" | "error" = "success") {
  const params = new URLSearchParams({ toast: message, toastType: type });
  return `${pathname}?${params.toString()}`;
}

function revalidateRooms() {
  revalidatePath("/admin/rooms");
  revalidatePath("/reservation");
  revalidatePath("/work-space");
}

async function ensureUniqueSlug(name: string, excludeId?: string) {
  const base = slugify(name) || `room-${Date.now()}`;
  let candidate = base;
  let suffix = 1;
  while (true) {
    const existing = await db.room.findFirst({
      where: { slug: candidate, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    if (!existing) return candidate;
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }
}

export async function createRoom(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  if (!name) redirect(toastUrl("/admin/rooms/new", "Nama ruangan wajib diisi.", "error"));

  const slug = await ensureUniqueSlug(name);
  const coverFile = formData.get("coverImage") as File | null;
  const coverUrl = coverFile ? await uploadRoomImage(coverFile, name) : "";

  const room = await db.room.create({
    data: {
      name,
      slug,
      description: String(formData.get("description") || "").trim() || null,
      capacity: Number(formData.get("capacity") || 0) || null,
      facilities: String(formData.get("facilities") || "").trim() || null,
      imageUrl: coverUrl || String(formData.get("imageUrl") || "").trim() || null,
      minimumOrder: Number(formData.get("minimumOrder") || 0) || null,
      pricePerHour: Number(formData.get("pricePerHour") || 0) || null,
      isAvailable: formData.has("isAvailable"),
      allowShared: formData.has("allowShared"),
      allowPrivate: formData.has("allowPrivate"),
    },
    select: { id: true },
  });

  // Upload gallery images
  const galleryFiles = formData.getAll("galleryImages") as File[];
  const validGallery = galleryFiles.filter((f) => f.size > 0 && f.type.startsWith("image/"));
  if (validGallery.length) {
    const uploaded = await Promise.all(
      validGallery.map((f, i) => uploadRoomImage(f, `${name}-gallery-${i}`)),
    );
    await db.roomImage.createMany({
      data: uploaded
        .filter(Boolean)
        .map((url, i) => ({ roomId: room.id, imageUrl: url, displayOrder: i })),
    });
  }

  // Operating hours
  await saveOperatingHours(room.id, formData);

  revalidateRooms();
  redirect(toastUrl("/admin/rooms", "Ruangan berhasil dibuat."));
}

export async function updateRoom(id: string, formData: FormData) {
  const current = await db.room.findUnique({ where: { id }, select: { name: true, imageUrl: true } });
  if (!current) redirect("/admin/rooms");

  const name = String(formData.get("name") || "").trim();
  if (!name) redirect(toastUrl(`/admin/rooms/${id}/edit`, "Nama ruangan wajib diisi.", "error"));

  const slug = await ensureUniqueSlug(name, id);
  const coverFile = formData.get("coverImage") as File | null;
  const coverUrl = coverFile ? await uploadRoomImage(coverFile, name) : "";
  const removeCover = formData.get("removeCover") === "on";

  let finalImageUrl = current.imageUrl;
  if (removeCover) finalImageUrl = null;
  if (coverUrl) finalImageUrl = coverUrl;
  if (!coverUrl && !removeCover) {
    const fallback = String(formData.get("imageUrl") || "").trim();
    if (fallback) finalImageUrl = fallback;
  }

  await db.room.update({
    where: { id },
    data: {
      name,
      slug,
      description: String(formData.get("description") || "").trim() || null,
      capacity: Number(formData.get("capacity") || 0) || null,
      facilities: String(formData.get("facilities") || "").trim() || null,
      imageUrl: finalImageUrl,
      minimumOrder: Number(formData.get("minimumOrder") || 0) || null,
      pricePerHour: Number(formData.get("pricePerHour") || 0) || null,
      allowShared: formData.has("allowShared"),
      allowPrivate: formData.has("allowPrivate"),
    },
  });

  // Gallery: handle removals + new uploads
  const removeIds = formData.getAll("removeImageIds").map(String).filter(Boolean);
  if (removeIds.length) {
    await db.roomImage.deleteMany({ where: { id: { in: removeIds }, roomId: id } });
  }

  const galleryFiles = formData.getAll("galleryImages") as File[];
  const validGallery = galleryFiles.filter((f) => f.size > 0 && f.type.startsWith("image/"));
  if (validGallery.length) {
    const maxOrder = await db.roomImage.findFirst({
      where: { roomId: id },
      orderBy: { displayOrder: "desc" },
      select: { displayOrder: true },
    });
    const startOrder = (maxOrder?.displayOrder ?? -1) + 1;
    const uploaded = await Promise.all(
      validGallery.map((f, i) => uploadRoomImage(f, `${name}-gallery-${i}`)),
    );
    await db.roomImage.createMany({
      data: uploaded
        .filter(Boolean)
        .map((url, i) => ({ roomId: id, imageUrl: url, displayOrder: startOrder + i })),
    });
  }

  // Operating hours
  await db.roomOperatingHour.deleteMany({ where: { roomId: id } });
  await saveOperatingHours(id, formData);

  revalidateRooms();
  redirect(toastUrl("/admin/rooms", "Ruangan berhasil disimpan."));
}

export async function deleteRoom(id: string) {
  await db.room.delete({ where: { id } });
  revalidateRooms();
  redirect(toastUrl("/admin/rooms", "Ruangan berhasil dihapus."));
}

export async function toggleRoomAvailability(id: string, isAvailable: boolean) {
  await db.room.update({ where: { id }, data: { isAvailable: !isAvailable } });
  revalidateRooms();
}

async function saveOperatingHours(roomId: string, formData: FormData) {
  const hours: { roomId: string; weekday: number; openTime: string; closeTime: string }[] = [];
  for (let day = 0; day <= 6; day++) {
    const enabled = formData.get(`hour_enabled_${day}`) === "on";
    const open = String(formData.get(`hour_open_${day}`) || "").trim();
    const close = String(formData.get(`hour_close_${day}`) || "").trim();
    if (enabled && open && close) {
      hours.push({ roomId, weekday: day, openTime: open, closeTime: close });
    }
  }
  if (hours.length) {
    await db.roomOperatingHour.createMany({ data: hours });
  }
}
