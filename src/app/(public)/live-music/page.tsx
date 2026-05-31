import type { LiveMusicSchedule } from "@prisma/client";
import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { statusLabel, t } from "@/lib/i18n";
import { requirePublicPanel } from "@/lib/public-panels";
import { HoverLift, Stagger, StaggerItem } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";

const WEEKDAY_LABEL_KEYS = {
  0: "admin.music.weekday.0",
  1: "admin.music.weekday.1",
  2: "admin.music.weekday.2",
  3: "admin.music.weekday.3",
  4: "admin.music.weekday.4",
  5: "admin.music.weekday.5",
  6: "admin.music.weekday.6",
} as const;

function weekdayLabel(weekday: number | null) {
  if (weekday === null || weekday < 0 || weekday > 6) return "-";
  return t(WEEKDAY_LABEL_KEYS[weekday as keyof typeof WEEKDAY_LABEL_KEYS]);
}

function MusicCard({
  item,
  dateLabel,
  typeLabel,
}: {
  item: LiveMusicSchedule;
  dateLabel: string;
  typeLabel: string;
}) {
  return (
    <StaggerItem key={item.id}>
      <HoverLift>
        <article className="card-premium public-live-music-card grid">
          <div className="relative h-56 overflow-hidden">
            {item.posterUrl ? (
              <Image src={item.posterUrl} alt={item.performerName} fill className="object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center bg-[color-mix(in_srgb,var(--surface)_74%,var(--card))]">
                <ImageIcon className="h-7 w-7 text-[var(--muted)]" />
              </div>
            )}
          </div>
          <div className="p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-accent text-xs font-black tracking-[0.2em] uppercase">
                {statusLabel(item.status)}
              </span>
              <span className="rounded-full bg-[var(--surface)] px-2.5 py-1 text-[10px] font-black uppercase">
                {typeLabel}
              </span>
            </div>
            <h2 className="mt-3 text-3xl font-black">{item.performerName}</h2>
            <p className="subtle mt-3">
              {item.genre || t("admin.music.noGenre")} · {dateLabel} · {item.startTime}
            </p>
          </div>
        </article>
      </HoverLift>
    </StaggerItem>
  );
}

export default async function Page() {
  await requirePublicPanel("liveMusic");
  const now = new Date();
  const [specialSchedules, routineSchedules] = await Promise.all([
    db.liveMusicSchedule.findMany({
      where: {
        status: "SCHEDULED",
        scheduleType: "SPECIAL",
        scheduleDate: { gte: now },
      },
      orderBy: { scheduleDate: "asc" },
    }),
    db.liveMusicSchedule.findMany({
      where: {
        status: "SCHEDULED",
        scheduleType: "ROUTINE",
      },
      orderBy: [{ weekday: "asc" }, { startTime: "asc" }],
    }),
  ]);

  return (
    <>
      <PageHero
        eyebrow={t("music.eyebrow")}
        title={t("music.title")}
        description={t("music.description")}
      />
      <section className="container-page grid gap-12 pb-16">
        <div className="grid gap-5">
          <div>
            <h2 className="text-2xl font-black lg:text-3xl">{t("music.section.special")}</h2>
          </div>
          {specialSchedules.length ? (
            <Stagger className="public-grid-two grid gap-5">
              {specialSchedules.map((item: LiveMusicSchedule) => (
                <MusicCard
                  key={item.id}
                  dateLabel={item.scheduleDate ? formatDate(item.scheduleDate) : "-"}
                  item={item}
                  typeLabel={t("music.type.special")}
                />
              ))}
            </Stagger>
          ) : (
            <div className="card-premium p-8 text-center">
              <p className="subtle">{t("music.empty.special")}</p>
            </div>
          )}
        </div>

        <div className="grid gap-5">
          <div>
            <h2 className="text-2xl font-black lg:text-3xl">{t("music.section.routine")}</h2>
            <p className="subtle mt-2">{t("music.section.routineSubtitle")}</p>
          </div>
          {routineSchedules.length ? (
            <Stagger className="public-grid-two grid gap-5">
              {routineSchedules.map((item: LiveMusicSchedule) => (
                <MusicCard
                  key={item.id}
                  dateLabel={weekdayLabel(item.weekday)}
                  item={item}
                  typeLabel={t("music.type.routine")}
                />
              ))}
            </Stagger>
          ) : (
            <div className="card-premium p-8 text-center">
              <p className="subtle">{t("music.empty.routine")}</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
