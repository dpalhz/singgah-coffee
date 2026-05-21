"use client";

import type { EventImage, EventStatus, PublicationStatus } from "@prisma/client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ExternalLink, ImagePlus, Pencil, Trash2 } from "lucide-react";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { Button } from "@/components/ui/Button";
import { formatText, statusLabel, t } from "@/lib/i18n";

type EventFormData = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  excerpt: string | null;
  body: string;
  posterUrl: string | null;
  eventDate: Date;
  startTime: string | null;
  endTime: string | null;
  location: string | null;
  status: EventStatus;
  publicationStatus: PublicationStatus;
  registrationUrl: string | null;
  whatsappContact: string | null;
  images: EventImage[];
};

type NewImagePreview = { name: string; url: string };

export function EventEditorFields({ event }: { event?: EventFormData }) {
  const posterImageInputRef = useRef<HTMLInputElement>(null);
  const newImagesInputRef = useRef<HTMLInputElement>(null);
  const posterObjectPreviewUrlRef = useRef<string | null>(null);
  const galleryObjectPreviewUrlsRef = useRef<string[]>([]);
  const existingImages = useMemo(
    () =>
      event?.images
        .filter((image) => image.imageUrl !== event.posterUrl)
        .slice()
        .sort((a, b) => a.displayOrder - b.displayOrder) ?? [],
    [event],
  );
  const [posterPreviewUrl, setPosterPreviewUrl] = useState(event?.posterUrl ?? "");
  const [posterFileName, setPosterFileName] = useState("");
  const [newImagePreviews, setNewImagePreviews] = useState<NewImagePreview[]>([]);

  function getFileName(url: string) {
    return url.split("/").pop() || url;
  }

  const posterPreviewLabel =
    posterFileName || (posterPreviewUrl ? getFileName(posterPreviewUrl) : "");

  const revokePosterPreview = () => {
    if (posterObjectPreviewUrlRef.current) {
      URL.revokeObjectURL(posterObjectPreviewUrlRef.current);
      posterObjectPreviewUrlRef.current = null;
    }
  };

  const revokeNewImagePreviews = () => {
    galleryObjectPreviewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    galleryObjectPreviewUrlsRef.current = [];
  };

  useEffect(() => {
    return () => {
      if (posterObjectPreviewUrlRef.current) {
        URL.revokeObjectURL(posterObjectPreviewUrlRef.current);
      }
      galleryObjectPreviewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const handlePosterImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    revokePosterPreview();
    const url = URL.createObjectURL(file);
    posterObjectPreviewUrlRef.current = url;
    setPosterPreviewUrl(url);
    setPosterFileName(file.name);
  };

  const clearPosterImage = () => {
    revokePosterPreview();
    setPosterFileName("");
    setPosterPreviewUrl(event?.posterUrl ?? "");
    if (posterImageInputRef.current) posterImageInputRef.current.value = "";
  };

  const handleNewImagesChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    revokeNewImagePreviews();

    const previews = files.map((file) => {
      const url = URL.createObjectURL(file);
      galleryObjectPreviewUrlsRef.current.push(url);
      return { name: file.name, url };
    });

    setNewImagePreviews(previews);
  };

  const clearNewImages = () => {
    revokeNewImagePreviews();
    setNewImagePreviews([]);
    if (newImagesInputRef.current) newImagesInputRef.current.value = "";
  };

  function getPublicationBadgeClass(status: PublicationStatus) {
    if (status === "PUBLISHED") {
      return "border-emerald-300 bg-emerald-400/20 text-emerald-700 shadow-[0_0_24px_rgba(52,211,153,0.35)]";
    }

    return "border-zinc-300 bg-zinc-200/60 text-zinc-600";
  }

  const eventDateValue = event?.eventDate
    ? new Date(event.eventDate).toISOString().slice(0, 10)
    : "";
  const publicationStatus = event?.publicationStatus ?? "DRAFT";
  const carouselPreviewItems = [
    ...(posterPreviewUrl
      ? [
          {
            key: "poster",
            label: posterPreviewLabel || t("admin.events.media.posterImage"),
            url: posterPreviewUrl,
          },
        ]
      : []),
    ...existingImages.map((image) => ({
      key: image.id,
      label: image.altText || getFileName(image.imageUrl),
      url: image.imageUrl,
    })),
    ...newImagePreviews.map((image) => ({
      key: image.url,
      label: image.name,
      url: image.url,
    })),
  ];
  const mediaSection = (
    <section className="card grid gap-5 overflow-hidden p-0">
      <input name="existingPosterUrl" type="hidden" value={event?.posterUrl ?? ""} />

      <div className="grid gap-0">
        <div className="grid min-w-0 bg-[var(--surface)]">
          <div className="relative min-h-[22rem] overflow-hidden lg:min-h-[28rem]">
            <label
              className="absolute top-4 right-4 z-10 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-white/25 bg-black/35 px-4 text-sm font-black text-white shadow-lg backdrop-blur transition hover:bg-black/55"
              htmlFor="posterImage"
              title={t("admin.events.media.editHeroImage")}
            >
              <Pencil className="h-4 w-4" />
              <span>{t("admin.events.media.editHeroImage")}</span>
            </label>
            <input
              accept="image/*"
              className="sr-only"
              id="posterImage"
              name="posterImage"
              onChange={handlePosterImageChange}
              ref={posterImageInputRef}
              type="file"
            />
            {posterPreviewUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt={event?.title ?? t("admin.events.media.previewAlt")}
                  className="h-full min-h-[22rem] w-full object-cover lg:min-h-[28rem]"
                  src={posterPreviewUrl}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 text-white md:p-7">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-black tracking-[0.12em] uppercase backdrop-blur">
                    {t("admin.events.media.heroBadge")}
                  </span>
                  <h2 className="mt-4 max-w-3xl text-2xl font-black md:text-4xl">
                    {event?.title || t("admin.events.media.heroPreview")}
                  </h2>
                  <p className="mt-2 max-w-xl text-sm text-white/80">
                    {posterPreviewLabel
                      ? formatText("admin.events.media.posterFile", { file: posterPreviewLabel })
                      : t("admin.events.media.heroImagesNote")}
                  </p>
                </div>
              </>
            ) : (
              <div className="grid min-h-[22rem] place-items-center p-6 text-center lg:min-h-[28rem]">
                <div>
                  <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[color-mix(in_srgb,var(--accent)_14%,white)] text-[var(--accent)]">
                    <ImagePlus className="h-7 w-7" />
                  </span>
                  <p className="mt-4 text-base font-black">{t("admin.events.media.noImage")}</p>
                  <p className="subtle mt-1 text-sm">{t("admin.events.media.noImageHint")}</p>
                </div>
              </div>
            )}
          </div>
          {carouselPreviewItems.length > 1 ? (
            <div className="min-w-0 border-t border-[var(--line)] bg-[var(--card)] p-3">
              <div className="flex gap-3 overflow-x-auto pb-1">
                {carouselPreviewItems.map((item, index) => (
                  <div
                    className="relative h-20 w-32 shrink-0 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]"
                    key={item.key}
                    title={item.label}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt={item.label} className="h-full w-full object-cover" src={item.url} />
                    <span className="absolute right-2 bottom-2 grid h-6 min-w-6 place-items-center rounded-full bg-black/60 px-2 text-[10px] font-black text-white">
                      {index + 1}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="grid gap-4 border-t border-[var(--line)] bg-[var(--card)] p-5 md:grid-cols-[minmax(0,1fr)_minmax(16rem,22rem)] md:items-start md:p-6">
          <div className="min-w-0">
            <p className="text-accent text-xs font-black tracking-[0.2em] uppercase">
              {t("admin.events.section.media")}
            </p>
            <h2 className="mt-2 text-xl font-black">{t("admin.events.images")}</h2>
            <p className="subtle mt-2 text-sm leading-6">
              {t("admin.events.media.heroImagesNote")}
            </p>
          </div>

          <div className="grid min-w-0 gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
            <p className="text-sm font-black">{t("admin.events.media.coverFlowTitle")}</p>
            <p className="subtle text-xs leading-5">{t("admin.events.media.coverFlowHint")}</p>
            {posterFileName ? (
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50"
                onClick={clearPosterImage}
                type="button"
              >
                <Trash2 className="h-4 w-4" />
                {t("admin.events.media.cancelPosterImage")}
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-5 px-5 pb-5 md:px-6 md:pb-6">
        <div className="grid gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-black">{t("admin.events.media.galleryTitle")}</p>
              <p className="subtle mt-1 text-xs">{t("admin.events.media.galleryHint")}</p>
            </div>
            <label
              className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--card)] px-4 py-2 text-sm font-bold transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              htmlFor="newImages"
            >
              <ImagePlus className="h-4 w-4" />
              {t("admin.events.media.uploadGalleryImages")}
            </label>
            <input
              accept="image/*"
              className="sr-only"
              id="newImages"
              multiple
              name="newImages"
              onChange={handleNewImagesChange}
              ref={newImagesInputRef}
              type="file"
            />
          </div>
          {newImagePreviews.length ? (
            <button
              className="inline-flex min-h-10 w-fit items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50"
              onClick={clearNewImages}
              type="button"
            >
              <Trash2 className="h-4 w-4" />
              {t("admin.events.media.cancelNewImages")}
            </button>
          ) : null}
        </div>

        {existingImages.length ? (
          <div className="grid gap-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-sm font-black">{t("admin.events.media.existingImages")}</p>
                <p className="subtle mt-1 text-xs">{t("admin.events.media.existingImagesHint")}</p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {existingImages.map((image, index) => {
                return (
                  <div
                    className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white/80"
                    key={image.id}
                  >
                    <div className="relative overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt={image.altText ?? getFileName(image.imageUrl)}
                        className="aspect-[16/10] w-full object-cover"
                        src={image.imageUrl}
                      />
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-black tracking-[0.1em] text-white uppercase backdrop-blur">
                        {formatText("admin.events.media.galleryOrder", {
                          order: String(index + 2),
                        })}
                      </span>
                    </div>
                    <div className="grid gap-3 p-3">
                      <input type="hidden" name="existingImageId" value={image.id} />
                      <input type="hidden" name="existingImageUrl" value={image.imageUrl} />
                      <input type="hidden" name="existingImageOrder" value={index} />
                      <div className="flex items-center justify-between gap-2">
                        <a
                          className="inline-flex min-w-0 items-center gap-2 text-xs font-bold transition hover:text-[var(--accent)]"
                          href={image.imageUrl}
                          rel="noreferrer"
                          target="_blank"
                        >
                          <span className="truncate">{getFileName(image.imageUrl)}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        </a>
                        <label
                          className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-[var(--line)] bg-[var(--card)] text-[var(--muted)] transition hover:border-red-300 hover:text-red-500"
                          title={t("admin.events.removeImage")}
                        >
                          <input
                            className="sr-only"
                            name="removeImageIds"
                            type="checkbox"
                            value={image.id}
                          />
                          <Trash2 className="h-4 w-4" />
                        </label>
                      </div>
                      <div className="grid gap-2">
                        <label className="text-xs font-bold" htmlFor={`alt-${image.id}`}>
                          {t("admin.events.altText")}
                        </label>
                        <input
                          className="input"
                          defaultValue={image.altText ?? ""}
                          id={`alt-${image.id}`}
                          name="existingImageAltText"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {newImagePreviews.length ? (
          <div className="grid gap-3">
            <div>
              <p className="text-sm font-black">{t("admin.events.media.newImages")}</p>
              <p className="subtle mt-1 text-xs">{t("admin.events.media.newImagesHint")}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {newImagePreviews.map((image, index) => (
                <div
                  className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]"
                  key={image.url}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt={image.name}
                    className="aspect-[16/10] w-full object-cover"
                    src={image.url}
                  />
                  <div className="p-3">
                    <p className="truncate text-sm font-black">{image.name}</p>
                    <p className="subtle mt-1 text-xs">
                      {formatText("admin.events.media.galleryOrder", {
                        order: String(existingImages.length + index + 2),
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );

  return (
    <div className="grid gap-6">
      {mediaSection}

      <section className="card grid gap-5 p-6 md:p-7">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-accent text-xs font-black tracking-[0.2em] uppercase">
              {t("admin.events.section.overview")}
            </p>
            <h2 className="mt-2 text-xl font-black">{t("admin.events.summary")}</h2>
            <p className="subtle mt-1 text-sm">{t("admin.events.dateHelp")}</p>
          </div>
          {event?.id && (
            <Button href={`/admin/events/${event.id}/preview`} size="sm" variant="secondary">
              {t("admin.events.previewLink")}
            </Button>
          )}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <label className="text-sm font-bold" htmlFor="title">
              {t("common.title")}
            </label>
            <input
              className="input"
              defaultValue={event?.title ?? ""}
              id="title"
              name="title"
              placeholder={t("admin.events.eventTitle")}
              required
            />
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-bold" htmlFor="slug">
              {t("admin.events.slug")}
            </label>
            <input
              className="input"
              defaultValue={event?.slug ?? ""}
              id="slug"
              name="slug"
              placeholder="community-latte-night"
            />
          </div>
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-bold" htmlFor="description">
            {t("common.description")}
          </label>
          <textarea
            className="input min-h-28"
            defaultValue={event?.description ?? ""}
            id="description"
            name="description"
            placeholder={t("common.description")}
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-bold" htmlFor="excerpt">
            {t("admin.events.excerpt")}
          </label>
          <textarea
            className="input min-h-24"
            defaultValue={event?.excerpt ?? ""}
            id="excerpt"
            name="excerpt"
            placeholder={t("admin.events.excerpt")}
          />
        </div>
      </section>

      <section className="card grid gap-5 p-6 md:grid-cols-2 md:p-7">
        <div className="md:col-span-2">
          <p className="text-accent text-xs font-black tracking-[0.2em] uppercase">
            {t("admin.events.section.schedule")}
          </p>
          <h2 className="mt-2 text-xl font-black">{t("admin.events.section.scheduleTitle")}</h2>
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-bold" htmlFor="eventDate">
            {t("common.date")}
          </label>
          <input
            className="input"
            defaultValue={eventDateValue}
            id="eventDate"
            name="eventDate"
            required
            type="date"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-bold" htmlFor="location">
            {t("common.location")}
          </label>
          <input
            className="input"
            defaultValue={event?.location ?? "Singgah Coffee"}
            id="location"
            name="location"
            placeholder={t("admin.events.location")}
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-bold" htmlFor="startTime">
            {t("admin.events.startTime")}
          </label>
          <input
            className="input"
            defaultValue={event?.startTime ?? ""}
            id="startTime"
            name="startTime"
            placeholder="19:00"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-bold" htmlFor="endTime">
            {t("admin.events.endTime")}
          </label>
          <input
            className="input"
            defaultValue={event?.endTime ?? ""}
            id="endTime"
            name="endTime"
            placeholder="21:00"
          />
        </div>
      </section>

      <section className="card grid gap-5 p-6 md:grid-cols-2 md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3 md:col-span-2">
          <div>
            <p className="text-accent text-xs font-black tracking-[0.2em] uppercase">
              {t("admin.events.section.publish")}
            </p>
            <h2 className="mt-2 text-xl font-black">{t("admin.events.section.publishTitle")}</h2>
          </div>
          <span
            className={`inline-flex min-h-9 items-center rounded-full border px-3 py-1 text-xs font-black tracking-[0.14em] uppercase ${getPublicationBadgeClass(publicationStatus)}`}
          >
            {statusLabel(publicationStatus)}
          </span>
        </div>
        <div className="grid gap-2 rounded-xl border border-[var(--line)] bg-[var(--card)] p-4">
          <p className="text-sm font-bold">{t("admin.events.publicationStatus")}</p>
          <p className="subtle text-sm">{t("admin.events.publishHint")}</p>
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-bold" htmlFor="status">
            {t("admin.events.eventStatus")}
          </label>
          <div className="relative">
            <select
              className="input appearance-none pr-10"
              defaultValue={event?.status ?? "UPCOMING"}
              id="status"
              name="status"
            >
              <option value="UPCOMING">{t("common.status.upcoming")}</option>
              <option value="ONGOING">{t("common.status.ongoing")}</option>
              <option value="FINISHED">{t("common.status.finished")}</option>
              <option value="CANCELLED">{t("common.status.cancelled")}</option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          </div>
        </div>
      </section>

      <section className="card grid gap-5 p-6 md:p-7">
        <div>
          <p className="text-accent text-xs font-black tracking-[0.2em] uppercase">
            {t("admin.events.section.content")}
          </p>
          <h2 className="mt-2 text-xl font-black">{t("admin.events.body")}</h2>
          <p className="subtle mt-1 text-sm">{t("admin.events.contentHint")}</p>
        </div>
        <RichTextEditor initialValue={event?.body ?? ""} name="body" />
      </section>

      <section className="card grid gap-5 p-6 md:grid-cols-2 md:p-7">
        <div className="md:col-span-2">
          <p className="text-accent text-xs font-black tracking-[0.2em] uppercase">
            {t("admin.events.section.cta")}
          </p>
          <h2 className="mt-2 text-xl font-black">{t("admin.events.section.ctaTitle")}</h2>
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-bold" htmlFor="registrationUrl">
            {t("admin.events.registrationUrl")}
          </label>
          <input
            className="input"
            defaultValue={event?.registrationUrl ?? ""}
            id="registrationUrl"
            name="registrationUrl"
            placeholder="https://"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-bold" htmlFor="whatsappContact">
            {t("admin.events.whatsappContact")}
          </label>
          <input
            className="input"
            defaultValue={event?.whatsappContact ?? ""}
            id="whatsappContact"
            name="whatsappContact"
            placeholder="62812xxxx"
          />
        </div>
      </section>

      <div className="card flex flex-wrap items-center justify-between gap-3 p-4 md:p-5">
        <p className="subtle text-sm">{t("admin.events.publishHint")}</p>
        <div className="flex flex-wrap justify-end gap-3">
          <Button href="/admin/events" variant="secondary">
            {t("common.back")}
          </Button>
          <Button name="publicationStatus" type="submit" value="DRAFT" variant="secondary">
            {t("admin.events.saveDraft")}
          </Button>
          <Button name="publicationStatus" type="submit" value="PUBLISHED" variant="primary">
            {t("admin.events.publish")}
          </Button>
        </div>
      </div>
    </div>
  );
}
