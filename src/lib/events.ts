import sanitize from "sanitize-html";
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
  return sanitize(input.trim(), {
    allowedTags: ["p", "br", "strong", "em", "u", "h2", "h3", "blockquote", "ul", "ol", "li", "a"],
    allowedAttributes: {
      a: ["href", "target", "rel"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    disallowedTagsMode: "discard",
  });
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
    event.posterUrl ??
    event.images?.slice().sort((a, b) => a.displayOrder - b.displayOrder)[0]?.imageUrl ??
    null
  );
}

export function getEventHeroAlt(
  event: {
    title?: string | null;
    images?: EventImage[];
    posterUrl?: string | null;
  } | null,
) {
  if (!event) return "";
  if (event.posterUrl) return event.title ?? "Event image";

  return (
    event.images?.slice().sort((a, b) => a.displayOrder - b.displayOrder)[0]?.altText ??
    event.title ??
    "Event image"
  );
}

export function getEventCarouselImages(
  event: {
    id?: string | null;
    title?: string | null;
    images?: EventImage[];
    posterUrl?: string | null;
  } | null,
) {
  if (!event) return [];

  const galleryImages =
    event.images
      ?.slice()
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .filter((image) => image.imageUrl !== event.posterUrl) ?? [];

  return [
    ...(event.posterUrl
      ? [
          {
            id: `${event.id ?? "event"}-poster`,
            imageUrl: event.posterUrl,
            altText: event.title ?? "Event poster",
          },
        ]
      : []),
    ...galleryImages.map((image) => ({
      id: image.id,
      imageUrl: image.imageUrl,
      altText: image.altText,
    })),
  ];
}
