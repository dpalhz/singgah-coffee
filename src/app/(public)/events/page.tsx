import { db } from "@/lib/db";
import { PUBLIC_PAGE_SIZE } from "@/lib/constants/public-pages";
import { t } from "@/lib/i18n";
import { requirePublicPanel } from "@/lib/public-panels";
import { PageHero } from "@/components/site/PageHero";
import { EventsClient } from "@/components/site/EventsClient";

export default async function Page() {
  await requirePublicPanel("events");

  const events = await db.event.findMany({
    where: { publicationStatus: "PUBLISHED" },
    include: { images: { orderBy: { displayOrder: "asc" } } },
    orderBy: [{ eventDate: "desc" }, { createdAt: "desc" }, { id: "desc" }],
    take: PUBLIC_PAGE_SIZE.events + 1,
  });

  const hasMore = events.length > PUBLIC_PAGE_SIZE.events;
  const items = hasMore ? events.slice(0, PUBLIC_PAGE_SIZE.events) : events;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  const serialized = items.map((e) => ({
    ...e,
    eventDate: e.eventDate.toISOString(),
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
    publishedAt: e.publishedAt?.toISOString() ?? null,
    images: e.images.map((img) => ({
      id: img.id,
      imageUrl: img.imageUrl,
      displayOrder: img.displayOrder,
    })),
  }));

  return (
    <>
      <PageHero
        eyebrow={t("events.eyebrow")}
        title={t("events.title")}
        description={t("events.description")}
      />
      <EventsClient initialEvents={serialized} initialCursor={nextCursor} />
    </>
  );
}
