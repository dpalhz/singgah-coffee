import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatusBadge, getStatusVariant } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { EventHeroCarousel } from "@/components/site/EventHeroCarousel";
import { EventRichContent } from "@/components/site/EventRichContent";
import { getAdminReturnTo } from "@/lib/admin-navigation";
import { db } from "@/lib/db";
import { formatDate, formatEventTimeRange, waLink } from "@/lib/format";
import { formatText, statusLabel, t } from "@/lib/i18n";
import { deleteEvent, publishEvent, unpublishEvent } from "../actions";

export default async function EventDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const requestHeaders = await headers();
  const backHref = getAdminReturnTo(
    await searchParams,
    "/admin/events",
    requestHeaders.get("referer"),
  );
  const event = await db.event.findUnique({
    where: { id },
    include: { images: { orderBy: { displayOrder: "asc" } } },
  });

  if (!event) notFound();

  const timeLabel = formatEventTimeRange(event.startTime, event.endTime);

  return (
    <AdminShell title={t("admin.events.title")}>
      <div className="grid gap-6">
        {/* Admin bar */}
        <div className="card flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="flex items-center gap-3">
            <Button
              href={backHref}
              prefix={<ArrowLeft className="h-4 w-4" />}
              size="sm"
              variant="ghost"
            >
              {t("common.back")}
            </Button>
            <div className="flex items-center gap-2">
              <StatusBadge dot variant={getStatusVariant(event.status)}>
                {statusLabel(event.status)}
              </StatusBadge>
              <StatusBadge dot variant={getStatusVariant(event.publicationStatus)}>
                {statusLabel(event.publicationStatus)}
              </StatusBadge>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button href={`/admin/events/${event.id}/edit`} size="sm" variant="primary">
              {t("admin.events.editAction")}
            </Button>
            {event.publicationStatus === "PUBLISHED" ? (
              <form action={unpublishEvent.bind(null, event.id)}>
                <Button size="sm" type="submit" variant="secondary">
                  {t("admin.events.unpublish")}
                </Button>
              </form>
            ) : (
              <form action={publishEvent.bind(null, event.id)}>
                <Button size="sm" type="submit" variant="secondary">
                  {t("admin.events.publish")}
                </Button>
              </form>
            )}
            {event.slug ? (
              <Button href={`/events/${event.slug}`} size="sm" target="_blank" variant="secondary">
                {t("admin.events.previewLink")}
              </Button>
            ) : null}
            <form action={deleteEvent.bind(null, event.id)}>
              <Button size="sm" type="submit" variant="danger">
                {t("common.delete")}
              </Button>
            </form>
          </div>
        </div>

        {/* Preview — mirrors public event detail layout */}
        <div className="grid gap-10">
          {/* Hero */}
          {event.images.length ? (
            <EventHeroCarousel
              fallbackAlt={event.title}
              images={event.images.map((image) => ({
                id: image.id,
                imageUrl: image.imageUrl,
                altText: image.altText,
              }))}
            />
          ) : event.posterUrl ? (
            <div className="card relative h-[320px] overflow-hidden p-2 sm:h-[420px]">
              <Image
                alt={event.title}
                className="rounded-lg object-cover"
                fill
                src={event.posterUrl}
              />
            </div>
          ) : (
            <div className="card flex h-[320px] items-center justify-center p-8 text-center sm:h-[420px]">
              <p className="subtle text-lg">{t("events.detail.heroFallback")}</p>
            </div>
          )}

          {/* Content + Sidebar */}
          <section className="grid gap-8 lg:grid-cols-[1.3fr_.7fr]">
            <div className="grid gap-5">
              <div>
                <p className="text-accent text-sm font-black tracking-[0.22em] uppercase">
                  {t("events.eyebrow")}
                </p>
                <h1 className="mt-3 text-4xl leading-none font-black md:text-5xl">{event.title}</h1>
                {event.excerpt ? (
                  <p className="subtle mt-5 max-w-3xl text-lg">{event.excerpt}</p>
                ) : null}
              </div>
              <EventRichContent html={event.body || `<p>${event.description || ""}</p>`} />
            </div>

            <aside className="grid h-fit gap-4 lg:sticky lg:top-6">
              <div className="card grid gap-4 p-6">
                <div>
                  <p className="subtle text-sm font-bold">{t("events.detail.when")}</p>
                  <p className="mt-1 text-lg font-black">{formatDate(event.eventDate)}</p>
                  {timeLabel ? <p className="subtle mt-1">{timeLabel}</p> : null}
                </div>
                <div>
                  <p className="subtle text-sm font-bold">{t("events.detail.where")}</p>
                  <p className="mt-1 text-lg font-black">{event.location}</p>
                </div>
                {event.registrationUrl ? (
                  <Button href={event.registrationUrl} target="_blank" variant="primary">
                    {t("events.detail.register")}
                  </Button>
                ) : null}
                {event.whatsappContact ? (
                  <Button
                    href={waLink(
                      event.whatsappContact,
                      formatText("events.contactMessage", { title: event.title }),
                    )}
                    target="_blank"
                    variant="secondary"
                  >
                    {t("events.detail.whatsapp")}
                  </Button>
                ) : null}
              </div>

              {/* Admin-only metadata */}
              <div className="card grid gap-3 p-6">
                <p className="text-xs font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                  Info Admin
                </p>
                <div className="grid gap-2 text-sm">
                  <p>
                    <span className="text-[var(--muted)]">Slug: </span>
                    <code className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-xs">
                      {event.slug}
                    </code>
                  </p>
                  <p>
                    <span className="text-[var(--muted)]">Dibuat: </span>
                    {formatDate(event.createdAt)}
                  </p>
                  {event.publishedAt ? (
                    <p>
                      <span className="text-[var(--muted)]">Dipublish: </span>
                      {formatDate(event.publishedAt)}
                    </p>
                  ) : null}
                </div>
              </div>
            </aside>
          </section>

          {/* Gallery thumbnails */}
          {event.images.length > 1 ? (
            <section className="grid gap-4">
              <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                Galeri ({event.images.length} gambar)
              </h2>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
                {event.images.map((img) => (
                  <div
                    key={img.id}
                    className="relative aspect-square overflow-hidden rounded-xl bg-[var(--surface)]"
                  >
                    <Image
                      alt={img.altText || ""}
                      className="object-cover"
                      fill
                      src={img.imageUrl}
                    />
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </AdminShell>
  );
}
