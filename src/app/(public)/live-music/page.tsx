import type { LiveMusicSchedule } from "@prisma/client";
import Image from "next/image";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { statusLabel, t } from "@/lib/i18n";
import { HoverLift, Stagger, StaggerItem } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";

export default async function Page() {
  const data = await db.liveMusicSchedule.findMany({ orderBy: { scheduleDate: "asc" } });
  return (
    <>
      <PageHero
        eyebrow={t("music.eyebrow")}
        title={t("music.title")}
        description={t("music.description")}
      />
      <Stagger className="container-page grid gap-5 md:grid-cols-2">
        {data.map((x: LiveMusicSchedule) => (
          <StaggerItem key={x.id}>
            <HoverLift>
              <article className="card grid overflow-hidden md:grid-cols-[220px_1fr]">
                <div className="relative h-56 md:h-full">
                  {x.posterUrl && (
                    <Image src={x.posterUrl} alt={x.performerName} fill className="object-cover" />
                  )}
                </div>
                <div className="p-6">
                  <span className="text-accent text-xs font-black tracking-[0.2em] uppercase">
                    {statusLabel(x.status)}
                  </span>
                  <h2 className="mt-3 text-3xl font-black">{x.performerName}</h2>
                  <p className="subtle mt-3">
                    {x.genre} · {formatDate(x.scheduleDate)} · {x.startTime}
                  </p>
                </div>
              </article>
            </HoverLift>
          </StaggerItem>
        ))}
      </Stagger>
    </>
  );
}
