import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { getEventHeroAlt, getEventHeroImage } from "@/lib/events";
import { formatDate, formatEventTimeRange } from "@/lib/format";
import { t } from "@/lib/i18n";
import { requirePublicPanel } from "@/lib/public-panels";
import { HoverLift, Stagger, StaggerItem } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";

export default async function Page() {
  await requirePublicPanel("events");
  const data = await db.event.findMany({
    where: { publicationStatus: "PUBLISHED" },
    include: { images: { orderBy: { displayOrder: "asc" } } },
    orderBy: [{ eventDate: "asc" }, { publishedAt: "desc" }],
  });

  return (
    <>
      <PageHero
        eyebrow={t("events.eyebrow")}
        title={t("events.title")}
        description={t("events.description")}
      />
      {data.length ? (
        <Stagger className="container-page public-grid-three grid gap-5 pb-16">
          {data.map((event) => {
            const hero = getEventHeroImage(event);
            const timeLabel = formatEventTimeRange(event.startTime, event.endTime);

            return (
              <StaggerItem key={event.id}>
                <HoverLift>
                  <Link
                    className="card block h-full overflow-hidden"
                    href={`/events/${event.slug}`}
                  >
                    <div className="relative h-64">
                      {hero ? (
                        <Image
                          src={hero}
                          alt={getEventHeroAlt(event)}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-[var(--surface)] p-6 text-center font-bold">
                          {t("events.detail.heroFallback")}
                        </div>
                      )}
                    </div>
                    <div className="grid gap-4 p-6">
                      <div className="flex flex-wrap items-center gap-3 text-sm font-bold">
                        <span className="rounded-full bg-[var(--surface)] px-3 py-1">
                          {formatDate(event.eventDate)}
                        </span>
                        {timeLabel ? (
                          <span className="rounded-full bg-[var(--surface)] px-3 py-1">
                            {timeLabel}
                          </span>
                        ) : null}
                      </div>
                      <div>
                        <h2 className="text-2xl font-black">{event.title}</h2>
                        <p className="subtle mt-2">{event.location}</p>
                      </div>
                      <p className="subtle">{event.excerpt || event.description}</p>
                    </div>
                  </Link>
                </HoverLift>
              </StaggerItem>
            );
          })}
        </Stagger>
      ) : (
        <section className="container-page pb-16">
          <div className="card p-10 text-center">
            <p className="subtle">{t("events.empty")}</p>
          </div>
        </section>
      )}
    </>
  );
}
