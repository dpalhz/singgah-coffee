import type { EventImage, EventStatus, PublicationStatus } from "@prisma/client";
import { ChevronDown, ExternalLink, ImagePlus, Trash2 } from "lucide-react";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { Button } from "@/components/ui/Button";
import { statusLabel, t } from "@/lib/i18n";

type EventFormData = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  excerpt: string | null;
  body: string;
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

export function EventEditorFields({
  event,
}: {
  event?: EventFormData;
}) {
  function getFileName(url: string) {
    return url.split("/").pop() || url;
  }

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

  return (
    <div className="grid gap-6">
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
            {t("admin.events.section.media")}
          </p>
          <h2 className="mt-2 text-xl font-black">{t("admin.events.images")}</h2>
          <p className="subtle mt-1 text-sm">{t("admin.events.heroImagesHint")}</p>
        </div>
        {event?.images.length ? (
          <div className="grid gap-3">
            {event.images
              .slice()
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((image, index) => (
                <div
                  key={image.id}
                  className="grid gap-4 rounded-2xl border border-[var(--line)] bg-white/70 p-4 md:grid-cols-[84px_1fr_.8fr_auto] md:items-start"
                >
                  <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt={image.altText ?? getFileName(image.imageUrl)} className="h-[84px] w-[84px] object-cover" src={image.imageUrl} />
                  </div>
                  <div className="grid gap-2">
                    <input type="hidden" name="existingImageId" value={image.id} />
                    <input type="hidden" name="existingImageUrl" value={image.imageUrl} />
                    <input type="hidden" name="existingImageOrder" value={index} />
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[var(--surface)] px-2.5 py-1 text-[11px] font-black tracking-[0.08em] uppercase">
                        {index === 0 ? t("admin.events.hero") : `${t("admin.events.image")} ${index + 1}`}
                      </span>
                    </div>
                    <a
                      className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-sm font-medium transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      href={image.imageUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <span className="max-w-[220px] truncate">{getFileName(image.imageUrl)}</span>
                      <ExternalLink size={14} />
                    </a>
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-bold" htmlFor={`alt-${image.id}`}>
                      {t("admin.events.altText")}
                    </label>
                    <input
                      className="input"
                      defaultValue={image.altText ?? ""}
                      id={`alt-${image.id}`}
                      name="existingImageAltText"
                    />
                  </div>
                  <label
                    className="mt-7 flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--card)] text-[var(--muted)] transition hover:border-red-300 hover:text-red-500"
                    title={t("admin.events.removeImage")}
                  >
                    <input className="sr-only" name="removeImageIds" type="checkbox" value={image.id} />
                    <Trash2 size={16} />
                  </label>
                </div>
              ))}
          </div>
        ) : null}
        <div className="grid gap-2">
          <label className="text-sm font-bold" htmlFor="newImages">
            {t("admin.events.uploadImages")}
          </label>
          <label
            className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-sm font-bold transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            htmlFor="newImages"
          >
            <ImagePlus size={16} />
            {t("admin.events.uploadImages")}
          </label>
          <p className="subtle text-xs">{t("admin.events.imageHint")}</p>
          <input className="sr-only" id="newImages" multiple name="newImages" type="file" accept="image/*" />
        </div>
      </section>

      <section className="card grid gap-5 p-6 md:p-7">
        <div>
          <p className="text-accent text-xs font-black tracking-[0.2em] uppercase">
            {t("admin.events.section.content")}
          </p>
          <h2 className="mt-2 text-xl font-black">{t("admin.events.body")}</h2>
          <p className="subtle mt-1 text-sm">Gunakan editor untuk menyusun halaman detail event.</p>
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
