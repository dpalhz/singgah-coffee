import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { EventHeroCarousel } from "@/components/site/EventHeroCarousel";
import { Button } from "@/components/ui/Button";
import { db } from "@/lib/db";
import { getEventCarouselImages } from "@/lib/events";
import { formatDate, formatEventTimeRange, waLink } from "@/lib/format";
import { t } from "@/lib/i18n";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.event.detail);
  if (denied) return denied;
  const { id } = await params;
  const event = await db.event.findUnique({
    where: { id },
    include: { images: { orderBy: { displayOrder: "asc" } } },
  });

  if (!event) notFound();

  const timeLabel = formatEventTimeRange(event.startTime, event.endTime);
  const carouselImages = getEventCarouselImages(event);

  return (
    <AdminShell title={`${t("admin.events.preview")} · ${event.title}`}>
      <div className="grid gap-8">
        <Button className="w-fit" href={`/admin/events/${event.id}/edit`} variant="secondary">
          {t("admin.events.edit")}
        </Button>

        {carouselImages.length ? (
          <EventHeroCarousel fallbackAlt={event.title} images={carouselImages} />
        ) : (
          <div className="card flex h-[320px] items-center justify-center p-8 text-center">
            <p className="subtle">{t("events.detail.heroFallback")}</p>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.3fr_.7fr]">
          <article
            className="prose-event card p-6 md:p-8"
            dangerouslySetInnerHTML={{
              __html:
                event.body ||
                `<h2>${event.title}</h2><p>${event.description || event.excerpt || ""}</p>`,
            }}
          />

          <aside className="grid h-fit gap-4">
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
                    `Halo, saya ingin tanya tentang event ${event.title}.`,
                  )}
                  target="_blank"
                  variant="secondary"
                >
                  {t("events.detail.whatsapp")}
                </Button>
              ) : null}
            </div>
          </aside>
        </div>
      </div>
    </AdminShell>
  );
}
