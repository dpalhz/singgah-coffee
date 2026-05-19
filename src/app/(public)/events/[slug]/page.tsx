import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getEventHeroImage } from "@/lib/events";
import { formatDate, formatEventTimeRange, waLink } from "@/lib/format";
import { formatText, t } from "@/lib/i18n";
import { HoverLift, Stagger, StaggerItem } from "@/components/motion/Motion";
import { EventHeroCarousel } from "@/components/site/EventHeroCarousel";
import { EventRichContent } from "@/components/site/EventRichContent";
import { Button } from "@/components/ui/Button";

async function getEvent(slug: string) {
  return db.event.findFirst({
    where: { slug, publicationStatus: "PUBLISHED" },
    include: {
      images: { orderBy: { displayOrder: "asc" } },
    },
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEvent(slug);

  if (!event) {
    return {
      title: t("events.title"),
      description: t("events.description"),
    };
  }

  return {
    title: `${event.title} | ${t("meta.title")}`,
    description: event.excerpt || event.description || t("events.description"),
    openGraph: getEventHeroImage(event)
      ? {
          images: [getEventHeroImage(event)!],
        }
      : undefined,
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getEvent(slug);

  if (!event) notFound();

  const related = await db.event.findMany({
    where: {
      publicationStatus: "PUBLISHED",
      id: { not: event.id },
    },
    include: { images: { orderBy: { displayOrder: "asc" } } },
    orderBy: { eventDate: "asc" },
    take: 3,
  });

  const timeLabel = formatEventTimeRange(event.startTime, event.endTime);

  return (
    <div className="container-page page-section grid gap-10">
      <Link className="text-sm font-bold text-[var(--accent)]" href="/events">
        {t("events.detail.back")}
      </Link>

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
            src={event.posterUrl}
            alt={event.title}
            fill
            className="rounded-lg object-cover"
          />
        </div>
      ) : (
        <div className="card flex h-[320px] items-center justify-center p-8 text-center sm:h-[420px]">
          <p className="subtle text-lg">{t("events.detail.heroFallback")}</p>
        </div>
      )}

      <section className="grid gap-8 lg:grid-cols-[1.3fr_.7fr]">
        <div className="grid gap-5">
          <div>
            <p className="text-accent text-sm font-black tracking-[0.22em] uppercase">
              {t("events.eyebrow")}
            </p>
            <h1 className="mt-3 text-4xl leading-none font-black md:text-6xl">{event.title}</h1>
            {event.excerpt ? <p className="subtle mt-5 max-w-3xl text-lg">{event.excerpt}</p> : null}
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
        </aside>
      </section>

      {related.length ? (
        <section className="grid gap-6">
          <div>
            <h2 className="text-3xl font-black">{t("events.detail.upcoming")}</h2>
          </div>
          <Stagger className="grid gap-5 md:grid-cols-3">
            {related.map((item) => (
              <StaggerItem key={item.id}>
                <HoverLift>
                  <Link className="card block h-full overflow-hidden" href={`/events/${item.slug}`}>
                    <div className="relative h-56 bg-[var(--surface)]">
                      {getEventHeroImage(item) ? (
                        <Image src={getEventHeroImage(item)!} alt={item.title} fill className="object-cover" />
                      ) : null}
                    </div>
                    <div className="grid gap-2 p-5">
                      <p className="text-sm font-bold text-[var(--accent)]">{formatDate(item.eventDate)}</p>
                      <h3 className="text-xl font-black">{item.title}</h3>
                      <p className="subtle">{item.excerpt || item.description}</p>
                    </div>
                  </Link>
                </HoverLift>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      ) : null}
    </div>
  );
}
