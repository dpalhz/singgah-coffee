import type { EventImage, PublicationStatus } from "@prisma/client";

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function stripHtml(html: string) {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function sanitizeRichTextHtml(input: string) {
  let html = input.trim();

  html = html.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "");
  html = html.replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "");
  html = html.replace(/\son\w+="[^"]*"/gi, "");
  html = html.replace(/\son\w+='[^']*'/gi, "");
  html = html.replace(/javascript:/gi, "");
  html = html.replace(/<(?!\/?(p|br|strong|em|u|h2|h3|blockquote|ul|ol|li|a)\b)[^>]*>/gi, "");

  return html;
}

export function normalizePublicationStatus(value: FormDataEntryValue | null): PublicationStatus {
  return value === "PUBLISHED" ? "PUBLISHED" : "DRAFT";
}

export function getEventHeroImage(
  event: {
    images?: EventImage[];
    posterUrl?: string | null;
  } | null,
) {
  if (!event) return null;
  return (
    event.images?.slice().sort((a, b) => a.displayOrder - b.displayOrder)[0]?.imageUrl ??
    event.posterUrl ??
    null
  );
}

export function getEventHeroAlt(
  event: {
    title?: string | null;
    images?: EventImage[];
  } | null,
) {
  if (!event) return "";
  return (
    event.images?.slice().sort((a, b) => a.displayOrder - b.displayOrder)[0]?.altText ??
    event.title ??
    "Event image"
  );
}
