import type { Event } from "@prisma/client";
import Image from "next/image";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { statusLabel, t } from "@/lib/i18n";
import { HoverLift, Stagger, StaggerItem } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";

export default async function Page() {
  const data = await db.event.findMany({ orderBy: { eventDate: "asc" } });
  return (
    <>
      <PageHero eyebrow={t("events.eyebrow")} title={t("events.title")} />
      <Stagger className="container-page grid gap-5 md:grid-cols-3">
        {data.map((e: Event) => (
          <StaggerItem key={e.id}>
            <HoverLift>
              <article className="card h-full overflow-hidden">
                <div className="relative h-64">
                  {e.posterUrl && (
                    <Image src={e.posterUrl} alt={e.title} fill className="object-cover" />
                  )}
                </div>
                <div className="p-6">
                  <span className="text-accent text-xs font-black">{statusLabel(e.status)}</span>
                  <h2 className="mt-2 text-2xl font-black">{e.title}</h2>
                  <p className="subtle mt-2">
                    {formatDate(e.eventDate)} · {e.location}
                  </p>
                  <p className="subtle mt-3">{e.description}</p>
                </div>
              </article>
            </HoverLift>
          </StaggerItem>
        ))}
      </Stagger>
    </>
  );
}
