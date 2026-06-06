"use server";

import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import type { EventStatus, PublicationStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { normalizePublicationStatus, sanitizeRichTextHtml, slugify, stripHtml } from "@/lib/events";
import { formatText, t } from "@/lib/i18n";
import { requirePermission } from "@/lib/rbac";
import { saveUploadedImage } from "@/lib/upload";

function normalizeEventStatus(value: FormDataEntryValue | null): EventStatus {
  switch (value) {
    case "ONGOING":
    case "FINISHED":
    case "CANCELLED":
      return value;
    default:
      return "UPCOMING";
  }
}

async function uploadImages(files: File[], slug: string) {
  if (!files.length) return [];

  const results = await Promise.all(
    files
      .filter((file) => file.size > 0)
      .map(async (file, index) => {
        const result = await saveUploadedImage(file, "events", `${slug}-${index}`);
        if (!result.ok) return null;
        return {
          imageUrl: result.url,
          altText: file.name.replace(/\.[^.]+$/, ""),
        };
      }),
  );

  return results.filter(Boolean) as { imageUrl: string; altText: string }[];
}

type EventImageDraft = {
  imageUrl: string;
  altText: string;
  displayOrder: number;
};

async function ensureUniqueSlug(input: string, excludeId?: string) {
  const base = slugify(input) || `event-${Date.now()}`;
  let candidate = base;
  let suffix = 1;

  while (true) {
    const existing = await db.event.findFirst({
      where: {
        slug: candidate,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });

    if (!existing) return candidate;
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }
}

function getExistingImages(formData: FormData) {
  const ids = formData.getAll("existingImageId").map(String);
  const urls = formData.getAll("existingImageUrl").map(String);
  const alts = formData.getAll("existingImageAltText").map(String);
  const orders = formData.getAll("existingImageOrder").map((value) => Number(value) || 0);
  const removeIds = new Set(formData.getAll("removeImageIds").map(String));

  return ids
    .map((id, index) => ({
      id,
      imageUrl: urls[index] || "",
      altText: alts[index] || "",
      displayOrder: orders[index] ?? index,
    }))
    .filter((image) => image.imageUrl && !removeIds.has(image.id));
}

function normalizeEventImages(images: EventImageDraft[], posterUrl: string | null) {
  return images
    .filter((image) => image.imageUrl && image.imageUrl !== posterUrl)
    .slice()
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((image, index) => ({
      imageUrl: image.imageUrl,
      altText: image.altText,
      displayOrder: index,
    }));
}

function getExistingPosterUrl(formData: FormData) {
  return String(formData.get("existingPosterUrl") || "").trim() || null;
}

async function uploadPosterImage(formData: FormData, slug: string) {
  const file = formData.get("posterImage");
  if (!(file instanceof File) || !file.size) return null;

  const [uploadedImage] = await uploadImages([file], `${slug}-poster`);
  return uploadedImage?.imageUrl ?? null;
}

function buildEventPayload(formData: FormData, publicationStatus: PublicationStatus) {
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const excerptInput = String(formData.get("excerpt") || "").trim();
  const body = sanitizeRichTextHtml(String(formData.get("body") || ""));
  const plainBody = stripHtml(body);
  const excerpt = excerptInput || description || plainBody.slice(0, 180);

  const eventDateStr = String(formData.get("eventDate") || "").trim();
  const eventDate = eventDateStr ? new Date(eventDateStr) : null;
  if (!eventDate || Number.isNaN(eventDate.getTime())) {
    throw new Error("Invalid event date");
  }

  return {
    title,
    description: description || excerpt || null,
    excerpt: excerpt || null,
    body,
    eventDate,
    startTime: String(formData.get("startTime") || "").trim() || null,
    endTime: String(formData.get("endTime") || "").trim() || null,
    location: String(formData.get("location") || "Singgah Coffee").trim(),
    status: normalizeEventStatus(formData.get("status")),
    publicationStatus,
    registrationUrl: String(formData.get("registrationUrl") || "").trim() || null,
    whatsappContact: String(formData.get("whatsappContact") || "").trim() || null,
  };
}

function revalidateEventPaths(slug?: string | null) {
  revalidatePath("/");
  revalidatePath("/admin/events");
  revalidatePath("/events");
  if (slug) revalidatePath(`/events/${slug}`);
}

function eventToastUrl(pathname: string, message: string) {
  const params = new URLSearchParams({
    toast: message,
    toastType: "success",
  });

  return `${pathname}?${params.toString()}`;
}

export async function createEvent(formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.event.create);
  const publicationStatus = normalizePublicationStatus(formData.get("publicationStatus"));
  const payload = buildEventPayload(formData, publicationStatus);
  const slug = await ensureUniqueSlug(String(formData.get("slug") || payload.title));
  const posterUrl = await uploadPosterImage(formData, slug);
  const uploadedImages = await uploadImages(formData.getAll("newImages") as File[], slug);
  const allImages = normalizeEventImages(
    uploadedImages.map((image, index) => ({
      ...image,
      displayOrder: index,
    })),
    posterUrl,
  );

  const event = await db.event.create({
    data: {
      ...payload,
      slug,
      posterUrl,
      publishedAt: publicationStatus === "PUBLISHED" ? new Date() : null,
      images: allImages.length
        ? {
            create: allImages,
          }
        : undefined,
    },
    select: { id: true, slug: true },
  });

  revalidateEventPaths(event.slug);
  redirect(eventToastUrl(`/admin/events/${event.id}/edit`, t("admin.events.toast.created")));
}

export async function updateEvent(id: string, formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.event.edit);
  const current = await db.event.findUnique({
    where: { id },
    select: { slug: true, publishedAt: true },
  });

  if (!current) {
    redirect("/admin/events");
  }

  const publicationStatus = normalizePublicationStatus(formData.get("publicationStatus"));
  const payload = buildEventPayload(formData, publicationStatus);
  const slug = await ensureUniqueSlug(String(formData.get("slug") || payload.title), id);
  const existingImages = getExistingImages(formData);
  const existingPosterUrl = getExistingPosterUrl(formData);
  const posterUrl = (await uploadPosterImage(formData, slug)) ?? existingPosterUrl;
  const uploadedImages = await uploadImages(formData.getAll("newImages") as File[], slug);
  const allImages: EventImageDraft[] = [...existingImages, ...uploadedImages].map(
    (image, index) => {
      const displayOrder = "displayOrder" in image ? Number(image.displayOrder) || 0 : index;

      return {
        imageUrl: image.imageUrl,
        altText: image.altText || payload.title,
        displayOrder,
      };
    },
  );
  const orderedImages = normalizeEventImages(allImages, posterUrl);

  await db.$transaction([
    db.eventImage.deleteMany({ where: { eventId: id } }),
    db.event.update({
      where: { id },
      data: {
        ...payload,
        slug,
        posterUrl,
        publishedAt: publicationStatus === "PUBLISHED" ? (current.publishedAt ?? new Date()) : null,
      },
    }),
    ...(orderedImages.length
      ? [
          db.eventImage.createMany({
            data: orderedImages.map((image) => ({
              eventId: id,
              imageUrl: image.imageUrl,
              altText: image.altText,
              displayOrder: image.displayOrder,
            })),
          }),
        ]
      : []),
  ]);

  revalidateEventPaths(current.slug);
  revalidateEventPaths(slug);
  redirect(eventToastUrl(`/admin/events/${id}/edit`, t("admin.events.toast.saved")));
}

export async function publishEvent(id: string) {
  await requirePermission(ADMIN_ACCESS_KEYS.event.publish);
  const event = await db.event.update({
    where: { id },
    data: {
      publicationStatus: "PUBLISHED",
      publishedAt: new Date(),
    },
    select: { slug: true },
  });

  revalidateEventPaths(event.slug);
  redirect(eventToastUrl("/admin/events", t("admin.events.toast.published")));
}

export async function unpublishEvent(id: string) {
  await requirePermission(ADMIN_ACCESS_KEYS.event.publish);
  const event = await db.event.update({
    where: { id },
    data: {
      publicationStatus: "DRAFT",
      publishedAt: null,
    },
    select: { slug: true },
  });

  revalidateEventPaths(event.slug);
  redirect(eventToastUrl("/admin/events", t("admin.events.toast.unpublished")));
}

export async function deleteEvent(id: string) {
  await requirePermission(ADMIN_ACCESS_KEYS.event.delete);
  const event = await db.event.delete({
    where: { id },
    select: { slug: true },
  });

  revalidateEventPaths(event.slug);
  redirect(eventToastUrl("/admin/events", t("admin.events.toast.deleted")));
}

export async function deleteSelectedEvents(formData: FormData) {
  await requirePermission(ADMIN_ACCESS_KEYS.event.delete);
  const ids = formData.getAll("eventIds").map(String).filter(Boolean);

  if (!ids.length) {
    redirect(eventToastUrl("/admin/events", t("admin.events.toast.noneSelected")));
  }

  const events = await db.event.findMany({
    where: { id: { in: ids } },
    select: { slug: true },
  });

  await db.event.deleteMany({
    where: { id: { in: ids } },
  });

  revalidateEventPaths();
  events.forEach((event) => revalidateEventPaths(event.slug));
  redirect(
    eventToastUrl(
      "/admin/events",
      formatText("admin.events.toast.bulkDeleted", { count: String(events.length) }),
    ),
  );
}
